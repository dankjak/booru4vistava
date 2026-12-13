# booru4vistava

This repository contains extensions that allow viewing content from various Booru-based image boards in [Vistava](https://vistava.net/). The following sites are currently supported:
- danbooru.donmai.us
- e621.net

## Installation

To install any of the extensions, go to the Releases page and download the most recent extension bundle(s) of your choice. Then open Vistava and click on "Install extension..." in the application menu. Select the file you just downloaded and confirm. The installation should be confirmed shortly after. If you want to customize the installation (e.g. add custom shortcuts, add username/API keys...), click "Yes" on the confirmation dialog (and read further below on how to edit the configuration correctly). Otherwise, click "No". Then, restart the application, and the extension should appear on the start page of the application.
 
## Privacy and safety

This extension doesn't collect or share any of your user data and only communicates with the host specified in the configuration files (as in, it only talks to the websites where it pulls the images and videos from). Feel free to have AI review the code in this repository to be sure it's safe and doesn't do anything evil. Unless you consider displaying porn evil. Because the extensions might do that.

## Configuration

After installing an extension, you have the option to customize the behaviour by editing the configuration file with a JSON editor of your choice, for example [notepad++](https://notepad-plus-plus.org/).

If you want to edit the configuration file some time afterwards, click on "Open settings folder" in the application menu, then navigate into the "include" and then the "Sources" subfolder - there, you'll see the configuration file of each installed extension. Open it with a JSON editor and you can change it as you wish. If you mess the file up, you can just reinstall the extension. Just don't create any copies of any files inside that "Sources" directory.

The following example is the configuration file of the "danbooru" extension, annotated with comments to explain each field:

```jsonc
// This is an annotated example configuration. The actual configuration file must not contain 
// any comments, as this isn't allowed in JSON.
{
   // The relative path of the main source code file. Do not edit this.
   "moduleFileName": "danbooru/SourceDanbooru.js",
   // The actual configuration of the extension. 
   // You may edit the contents inside the curly braces.
   "configuration": {
      // The label of the extension (as shown in Vistava) - 
      "name": "danbooru",
      // The hostname (not URL!) where the extension pulls the content from. 
      // You could change this to the hostname of a mirror if the page becomes unavailable.
      "hostname": "danbooru.donmai.us",
      // The username/user ID and API key to be used. Can be left empty to browse anonymously, 
      // but certain features might be missing or restricted.
      "authentication": {
         "user": "",
         "apiKey": ""
      },
      // Defines shortcuts which are displayed on the main screen. You can add or remove 
      // them (within the square brackets) as you like.
      "shortcuts": [
         // Each shortcut has the following structure of "label", "query" and "hidden", 
         // must be enclosed in curly braces, and - unless it's the last entry - 
         // have a trailing comma after the braces.
         {
            // This is the label displayed in Vistava.
            "label": "Genshin Impact",
            // This is the search query, consisting of tags or meta-tags 
            // (like for sorting or filtering).
            "query": "genshin_impact",
            // Set this to true (without quotes) to hide the entry in Vistava, or false 
            // to display it normally on the main page.
            "hidden": false
         },
         {
            "label": "Search...",
            // To open a dialog for custom search input, use the %user% variable. 
            // You can add more tags/meta-tags before or after, the variable will basically 
            // be replaced in the app with whatever you type into the search box.
            "query": "%user%",
            "hidden": false
         },
         {
            "label": "Favorites",
            // If your favorites are public (or if they are private and you added your 
            // authentication information above), you can replace YOUR_USERNAME with your 
            // username (e.g. "fav:blerhg") to see your favorites.
            "query": "ordfav:YOUR_USERNAME",
            "hidden": true
         },
         {
            "label": "Highest score",
            // As described above, you may also use booru-style meta-tags for sorting and 
            // filtering and combine them with other queries, as you would when using 
            // the original website.
            "query": "rating:general order:score",
            "hidden": false
         }
      ],
      // This is the query that is used for the main page - its content is shown below 
      // the shortcuts. The default one here makes it that only safe-for-work content 
      // is displayed - an empty string ("") would show everything though.
      "homeQuery": "rating:general",
      // Any items that have the tags listed in the following (each separated by a 
      // single space) are automatically filtered out and won't be displayed. 
      // Don't use meta-tags here.
      "blacklist": "death"
   }
}
```

Again, the comments inside the example above **must not** be copied into the actual configuration file and are just for explanation purposes. Valid JSON files must not contain comments, trailing commas and have various other requirements to be valid. If unsure, use a JSON editor with syntax highlighting or put your configuration file into a [JSON syntax checker](https://jsonchecker.com/) before saving your changes.

## Developer information

This repository is based on the [Vistava Extension Template](https://github.com/bauermaximilian/Vistava.Extension) with a few adjustments on the bundle script to allow for deploying multiple extensions reusing some code that would have to be duplicated otherwise. For this, a symlink to the `Shared/Booru/Booru` directory is created into each extension's "Sources" directory. Make sure your GIT is configured to support checking out symlinks properly (`core.symlinks` must have the default value `true`) and your file system must support it (sorry, FAT32 fans).

The `bundle-extension.js` script was changed so that 7-zip would actually resolve the symlinks - some StackOverflow posts suggest that this might not be supported on Windows. If the build script fails, try using WSL or MSYS.

# License

Copyright (C) 2026 dankjak

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.

## Third-party licenses

- [Vistava Extension Template](https://github.com/bauermaximilian/Vistava.Extension) (under the [GNU General Public License (GPL) version 3](https://www.gnu.org/licenses/gpl-3.0.html))
- [7zip-min](https://www.npmjs.com/package/7zip-min) (under the MIT license)
- [vistava.js](https://github.com/bauermaximilian/vistava.js) (under the [GNU General Public License (GPL) version 3](https://www.gnu.org/licenses/gpl-3.0.html))