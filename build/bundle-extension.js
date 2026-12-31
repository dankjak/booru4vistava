// SPDX-License-Identifier: GPL-3.0-or-later

import { pack, cmd } from '7zip-min';
import { existsSync, rmSync } from "fs";
import { cp, mkdir, readdir, rm, stat, utimes } from 'fs/promises';
import { join } from "path";

/**
 * @param {string} path
 * @param {Date} [now=new Date()] 
 */
async function setCurrentTimestampsAsync(path, now = new Date()) {
   let entryStats = await stat(path);

   if (entryStats.isDirectory()) {
      for (let entryName of await readdir(path)) {
         await setCurrentTimestampsAsync(join(path, entryName), now);
      }
   }

   await utimes(path, now, now);
}

/**
 * @param {string} sourcePath
 * @param {string} targetPath
 */
async function copyWithCurrentTimestampsAsync(sourcePath, targetPath) {
   await cp(sourcePath, targetPath, { recursive: true, dereference: true });
   await setCurrentTimestampsAsync(targetPath);
}

const sourceDirectory = process.argv[2];
const extensionIdentifier = process.argv[3];
   
const outputDirectory = "dist";
const extensionBundleFileExtension = "vex.zip";

try {
   let extensionVersion = (process.env["npm_package_version"] ?? "").trim();

   if (extensionIdentifier.length === 0) {
      throw new Error("No valid extension identifier was specified!");
   }
   if (extensionVersion.length === 0) {
      throw new Error("No valid extension version was specified!");
   }

   if (!/^[a-z0-9_]+$/.test(extensionIdentifier)) {
      throw new Error("The specified extension identifier is invalid! " +
         "Only lowercase letters, digits and underscores are allowed.");
   }

   console.log(`Starting bundling of extension "${extensionIdentifier}" (version ${extensionVersion})...`);

   let expectedExtensionDefinitionFileName = `${extensionIdentifier}.source.json`;
   let expectedExtensionSourceDirectoryName = `${extensionIdentifier}`;
   let bundleFileName = `${extensionIdentifier}-${extensionVersion}.${extensionBundleFileExtension}`;

   let expectedExtensionDefinitionFilePath = join(sourceDirectory, expectedExtensionDefinitionFileName);
   let expectedExtensionSourceDirectoryPath = join(sourceDirectory, expectedExtensionSourceDirectoryName);
   let extensionBundleTargetFilePath = join(outputDirectory, bundleFileName);

   if (!existsSync(expectedExtensionDefinitionFilePath)) {
      throw new Error(`The extension definition file "${expectedExtensionDefinitionFilePath}" wasn't found!`);
   }
   if (!existsSync(expectedExtensionSourceDirectoryPath)) {
      throw new Error(`The extension source files directory "${expectedExtensionDefinitionFilePath}" wasn't found!`);
   }
   if (existsSync(extensionBundleTargetFilePath)) {
      console.info(`Found existing extension bundle file under "${extensionBundleTargetFilePath}" - overwriting...`);
      rmSync(extensionBundleTargetFilePath);
   } else {
      console.info(`Creating new extension bundle file under "${extensionBundleTargetFilePath}"...`);
   }

   try {
      const readmeFileName = "README.md";
      const packageFileName = "package.json";
      const tmpDirName = "tmp";
      let tmpPath = join(tmpDirName, extensionIdentifier);
      process.chdir(sourceDirectory);

      // Ensure previous temporary files don't accidentally pollute the build
      if (existsSync(join("..", "dist", tmpDirName))) {
         throw new Error("Fragments from previous build found! Please remove \"dist/tmp\" and try again.");
      }

      // Add the extension files and package metadata into the temporary directory
      process.chdir(join("..", outputDirectory));
      await mkdir(tmpPath, { recursive: true });
      await copyWithCurrentTimestampsAsync(
         join("..", expectedExtensionDefinitionFilePath),
         join(tmpDirName, expectedExtensionDefinitionFileName)
      );
      for (const entryName of await readdir(join("..", expectedExtensionSourceDirectoryPath))) {
         await copyWithCurrentTimestampsAsync(
            join("..", expectedExtensionSourceDirectoryPath, entryName),
            join(tmpPath, entryName)
         );
      }
      await copyWithCurrentTimestampsAsync(join("..", packageFileName), join(tmpPath, packageFileName));
      if (existsSync(join("..", readmeFileName))) {
         await copyWithCurrentTimestampsAsync(join("..", readmeFileName), join(tmpPath, readmeFileName));
      }
      await setCurrentTimestampsAsync(tmpPath);
      process.chdir(tmpDirName);
      await pack(expectedExtensionDefinitionFileName, join("..", bundleFileName));
      await cmd(["a", join("..", bundleFileName), extensionIdentifier]);

      // Remove the temporary bundle contents
      try {
         process.chdir("..");
         await rm(tmpDirName, { recursive: true });
      } catch (error) {
         console.warn("Couldn't clean up temporary files! Please remove \"dist/tmp\" manually.");
      }
   } catch (error) {
      throw new Error(`Creating extension bundle failed: ${error}`);
   }

   console.info(`Success: Created extension bundle under "${extensionBundleTargetFilePath}".`);
} catch (error) {
   console.error(`${error}`);
}