// SPDX-License-Identifier: GPL-3.0-or-later

import { Dialog } from "../../Dependencies/vistava.js/src/Components/Dialog/Dialog.js";
import { MediaTypes } from "../../Dependencies/vistava.js/src/Shared/MediaTypes.js";
import { Configuration } from "./Booru/Configuration.js";
import { ContentRetriever } from "./Booru/ContentRetriever.js";

const headerUserAgent = "Gelbooru extension for Vistava/1.2 (by dankjak)";

/**
 * @extends {ContentRetriever<Configuration, Post>}
 */
export class ContentRetrieverGelbooru extends ContentRetriever {
   /**
    * @typedef {object} Post
    * @property {number} id
    * @property {string} tags
    * @property {string} title
    * @property {string?} source
    * @property {string?} file_url
    * @property {string?} preview_url
    * @property {string?} sample_url
    */
   
   /**
    * @typedef {import(
    * "../../Dependencies/vistava.js/src/Components/TileGrid/Shared/TileValue.js")
    * .TileValueInitializer} TileValueInitializer
    */

   /**
    * @virtual
    * @protected
    * @param {number} page 
    * @returns {Promise<import("./Booru/ContentRetriever.js").ContentRetrieverRequest>}
    */
   async buildRequestAsync(page) {
      let query = await this.getQueryWithUserInputAsync();

      let searchParams = this.buildDefaultUrlSearchParams(page, query, p => {
         p.set("page", "dapi");
         p.set("s", "post");
         p.set("q", "index");
         p.set("json", "1");
      }, "pid");
      this.configuration.authentication.tryAddAsUrlSearchParams(searchParams);
      
      let url = `https://${this.configuration.hostname}/index.php?${searchParams}`;
      let headers = {
         "User-Agent": headerUserAgent
      };

      return { url: this.tryGetProxiedUrl(url) ?? "", init: { headers } };
   }

   /**
    * @override
    * @virtual
    * @param {any} apiResponse 
    * @returns {Post[]}
    */
   getPostsFromApiResponse(apiResponse) {
      return apiResponse.post ?? [];
   }

   /**
    * @override
    * @protected
    * @virtual
    * @param {number} status 
    * @param {string} statusInfo 
    * @returns {Promise<void>}
    */
   async showErrorDialogAsync(status, statusInfo) {
      if (status === 0 && statusInfo.length > 0) {
         await Dialog.showErrorAsync(
            "The Gelbooru API prohibits displaying its content within a web browser.\n" + 
            "For now, this extension is supported in the desktop app only. Sorry!",
            "API usage restricted", ["OK"]);
      }
      else if (status === 401) {
         await Dialog.showErrorAsync("Gelbooru requires users to specify an API key and user ID.\n" + 
            "Please go into your Gelbooru account settings and copy the API key and user ID into the " +
            "configuration of this extension.\nSee the extension documentation for more help.",
            "API credentials required", ["OK"]);
      } else {
         await super.showErrorDialogAsync(status, statusInfo);
      }
   }

   /**
    * @protected
    * @virtual
    * @param {Post} entry
    * @returns {TileValueInitializer?}
    */
   convertEntryToTileValue(entry) {
      /** @type {TileValueInitializer?} */
      let data = {
         mediaUrl: this.tryGetProxiedUrl(entry.file_url),
         mediaType: entry.file_url != null ?
            MediaTypes.getFileTypeFromUrl(entry.file_url) : null,
         mediaPreviewUrl: this.tryGetProxiedUrl(entry.sample_url),
         mediaPreviewType: entry.preview_url != null ?
            MediaTypes.getFileTypeFromUrl(entry.preview_url) : null,
         thumbnailUrl: this.tryGetProxiedUrl(entry.preview_url),
         thumbnailType: entry.preview_url != null ?
            MediaTypes.getFileTypeFromUrl(entry.preview_url) : null,
         label: entry.title,
         sourceUrl: `https://${this.configuration.hostname}/index.php?page=post&s=view&id=${entry.id}`
      };

      let tags = new Set(entry.tags.split(" "));
      let blacklisted = this.configuration.blacklist.intersection(tags);
      if (blacklisted.size > 0) {
         console.log(`Hidden post #${entry.id} (blacklisted tags: ${blacklisted.values().toArray().join(", ")})`);
         data = null;
      }

      return data;
   }
}