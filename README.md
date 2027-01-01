# booru4vistava

A collection of Vistava extensions for letting you browse the following booru-style image boards in [Vistava](https://vistava.net/):

- danbooru.donmai.us 🔞
- gelbooru.com 🔞
- rule34.xxx 🔞
- safebooru.org 
- e621.net 🔞
- e926.net 

## Installation

Download the extension you want from the Releases page.

1. Open Vistava.
2. Open the application menu and choose **Install extension...**.
3. Select the downloaded extension and confirm.
4. When Vistava offers to customize the install, choose:
   - **Yes** if you want to add shortcuts or authentication details now.
   - **No** if you prefer to use the defaults and configure things later.
5. Restart Vistava. The extension should appear on the start page.

## Privacy and safety

These extensions do not collect or share your user data. They communicate only with hosts specified in their configuration files, meaning the booru websites hosting the images and videos. The full source code is here for review.

> [!WARNING]
> Some extensions can display adult content. If that is not something you want to see, use the available blacklist feature, filtering metatags, or stick to sources that don't show this kind of content.

## Configuration

After installation, you can customize each extension by editing its JSON configuration file. A standard JSON editor such as [Notepad++](https://notepad-plus-plus.org/) is a good fit.

To find the configuration of an extension:

1. Open Vistava's application menu.
2. Choose **Open settings folder**.
3. Enter the `include` directory, then the `Sources` directory.
4. Open the relevant extension configuration file (with the `.source.json` or just `.source` extension) in your JSON editor.

You may reinstall an extension to replace a damaged configuration. Please do not create copies of configuration files in the `Sources` directory or Vistava might crap itself.

### Danbooru configuration example

The following is an annotated example for the Danbooru extension:

```jsonc
// This is an annotated example. The real configuration file must not contain comments,
// as comments are not valid in JSON.
{
  // Relative path to the extension's main source file. Do not edit this.
  "moduleFileName": "danbooru/SourceDanbooru.js",

  // Extension settings live in this object.
  "configuration": {
    // Name displayed in Vistava.
    "name": "danbooru",

    // Hostname only, not a full URL.
    // This may be changed to an available mirror if needed.
    "hostname": "danbooru.donmai.us",

    // Optional user ID and API key. Empty values allow anonymous browsing,
    // though some features may be unavailable or restricted.
    "authentication": {
      "user": "",
      "apiKey": ""
    },

    // Shortcuts shown on the main screen.
    "shortcuts": [
      {
        // Text shown for this shortcut.
        "label": "Genshin Impact",
        // Booru search tags or meta-tags.
        "query": "genshin_impact",
        // true hides the shortcut; false shows it.
        "hidden": false
      },
      {
        "label": "Search...",
        // %user% is replaced with text entered in Vistava's search dialog, which is
        // only shown when a query contains the %user% token.
        "query": "%user%",
        "hidden": false
      },
      {
        "label": "Favorites",
        // Public favorites, or private favorites with authentication configured,
        // can use a username such as "fav:blerhg" (with "blergh" being the username).
        "query": "ordfav:YOUR_USERNAME",
        "hidden": true
      },
      {
        "label": "Highest score",
        // Booru-style sorting and filtering tags can be combined normally.
        "query": "rating:general order:score",
        "hidden": false
      }
    ],

    // Search applied to the main page.
    // This example limits the feed to safe-for-work content.
    // An empty string ("") would remove this filter.
    "homeQuery": "rating:general",

    // Space-separated tags to filter out automatically.
    // Do not use meta-tags in this field.
    "blacklist": "death"
  }
}
```

> [!IMPORTANT]
> Do not copy the comments into the actual configuration file. Valid JSON cannot contain comments or trailing commas. Use the JSON syntax check in your editor or a [JSON syntax checker](https://jsonchecker.com/) to help catch mistakes before you save.

### Setting up API credentials for Gelbooru and rule34

Gelbooru and rule34.xxx use API credentials. You can find them in your Gelbooru account settings or on the rule34 account options page. They may look similar to this:

```text
&api_key=123abcd12ab345678ffabc123123997xxx69&user_id=1234567
```

Copy the values for `api_key` and `user_id` separately into `gelbooru.source.json` under `apiKey` and `user`:

```json
{
  "authentication": {
    "user": "1234567",
    "apiKey": "123abcd12ab345678ffabc123123997xxx69"
  }
}
```

Copy only the credential values. Do not include separators or parameter names such as `=` or `&`; otherwise, authentication may fail.

## Developer information

This repository is based on the [Vistava Extension Template](https://github.com/bauermaximilian/Vistava.Extension), with adjustments to the bundling script so multiple extensions can share code instead of keeping separate copies for every build.

For this to work, the `Shared/Booru/Booru` directory is symlinked into each extension's `Sources` directory. Configure Git to preserve symlinks:

```bash
git config core.symlinks true
```


The `bundle-extension.js` script includes handling for 7-Zip resolving symlinks. Symlink support is not always reliable on Windows, so WSL or MSYS is the recommended fallback if the build script fails.

# License

Copyright (C) 2026-2027 dankjak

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
