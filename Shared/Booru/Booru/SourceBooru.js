// SPDX-License-Identifier: GPL-3.0-or-later

import { InvalidOperationError } from "../../../Dependencies/vistava.js/src/Errors/InvalidOperationError.js";
import { Assert } from "../../../Dependencies/vistava.js/src/Shared/Assert.js";
import { SourceSegmented, SourceSegmentedContentRetriever } from "../../../Dependencies/vistava.js/src/Shared/SourceSegmented.js";
import { Configuration } from "./Configuration.js";
import { ContentRetriever } from "./ContentRetriever.js";

/** @extends {SourceSegmented<import("./Configuration.js").ConfigurationInit, TileValueInitializer?>} */
export class SourceBooru extends SourceSegmented {
   /**
    * @typedef {import(
    * "../../../Dependencies/vistava.js/src/Components/TileGrid/Shared/TileValue.js")
    * .TileValueInitializer} TileValueInitializer
    */

   /**
    * @template T
    * @typedef {import("../../../Dependencies/vistava.js/src/Utils/ClassUtils.js").ClassType<T>} ClassType<T>
    */

   /** @type {Configuration} */
   #configuration;

   /** @type {ClassType<ContentRetriever>} */
   #contentRetrieverConstructor;

   /**
    * @param {import("./Configuration.js").ConfigurationInit} configuration
    * @param {import("../../../Dependencies/vistava.js/src/Shared/Source.js").SourceHostAppInfo} hostAppInfo
    * @param {ClassType<ContentRetriever<any,any>>} contentRetrieverConstructor
    */
   constructor(configuration, hostAppInfo, contentRetrieverConstructor) {
      super(configuration, hostAppInfo);
      try {
         this.#configuration = new Configuration(configuration);
      } catch (error) {
         throw new InvalidOperationError("The configuration contained errors that " +
            "must be resolved before the extension can be used:\n" + error);
      }

      Assert.classType(contentRetrieverConstructor, "contentRetrieverConstructor", true);
      this.#contentRetrieverConstructor = contentRetrieverConstructor;
   }

   /**
    * @virtual @protected
    * @param {string} query 
    * @returns {SourceSegmentedContentRetriever<TileValueInitializer?>}
    */
   createContentRetriever(query) {
      return new this.#contentRetrieverConstructor(query, this.#configuration, this.hostAppInfo);
   }
}

