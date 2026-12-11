// SPDX-License-Identifier: GPL-3.0-or-later

import { Dialog } from "../../Dependencies/vistava.js/src/Components/Dialog/Dialog.js";
import { MediaTypes } from "../../Dependencies/vistava.js/src/Shared/MediaTypes.js";
import { Configuration } from "./Booru/Configuration.js";
import { ContentRetriever } from "./Booru/ContentRetriever.js";

const apiEndpointPosts = "posts.json";

/**
 * @extends {ContentRetriever<Configuration, Post>}
 */
export class ContentRetrieverDanbooru extends ContentRetriever {
   /**
    * @typedef {object} Post
    * @property {number} id
    * @property {string} created_at
    * @property {number} score
    * @property {string} tag_string
    * @property {string?} source
    * @property {MediaAsset} media_asset
    */

   /**
    * @typedef {object} MediaAsset
    * @property {number} id
    * @property {string} created_at
    * @property {string} updated_at
    * @property {MediaAssetVariant[]} variants
    */

   /**
    * @typedef {object} MediaAssetVariant
    * @property {string} type
    * @property {number} width
    * @property {number} height
    * @property {string} file_ext
    * @property {string} url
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
      let searchParams = this.buildDefaultUrlSearchParams(page, query);
      this.configuration.authentication.tryAddAsUrlSearchParams(searchParams, "api_key", "login");
      
      let url = `https://${this.configuration.hostname}/${apiEndpointPosts}?${searchParams}`;

      return { url, init: { } };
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
      if (status === 401) {
         await Dialog.showErrorAsync("Danbooru requires users to specify a valid API key and user ID.\n" + 
            "Please go into your Danbooru account settings and copy the API key and user ID into the " +
            "configuration of this extension\n. See the extension documentation for more help.",
            "API credentials required", ["OK"]);
      } else if (status === 422) {
         await Dialog.showErrorAsync("Danbooru only allows searching for up to two tags at a time.\n" + 
            "You can raise the limits by adding your username/API key to the configuration and/or \n" +
            "upgrading your account to \"Gold\".\nPlease see the Danbooru website for more information.",
            "Danbooru search limit reached", ["OK"]);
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
      let data = null;

      if ((entry.media_asset?.variants?.length ?? 0) > 0) {
         /** @type {MediaAssetVariant?} */
         let thumbnailAsset = null;
         /** @type {MediaAssetVariant?} */
         let previewAsset = null;
         /** @type {MediaAssetVariant?} */
         let mainAsset = null;

         for (let asset of entry.media_asset.variants) {
            if (thumbnailAsset === null && asset.width >= 200) {
               thumbnailAsset = asset;
            }
            if (previewAsset === null && asset.type === "sample") {
               previewAsset = asset;
            }
            if (mainAsset === null && asset.type === "original") {
               mainAsset = asset;
            }
         }

         data = {
            mediaUrl: mainAsset?.url,
            mediaType: mainAsset?.url != null ?
               MediaTypes.getFileTypeFromUrl(mainAsset.url) : null,
            mediaPreviewUrl: previewAsset?.url,
            mediaPreviewType: previewAsset?.url != null ?
               MediaTypes.getFileTypeFromUrl(previewAsset.url) : null,
            thumbnailUrl: thumbnailAsset?.url,
            thumbnailType: thumbnailAsset?.url != null ?
               MediaTypes.getFileTypeFromUrl(thumbnailAsset.url) : null,
            sourceUrl: `https://${this.configuration.hostname}/posts/${entry.id}`
         };
      }

      let tags = new Set(entry.tag_string.split(" "));
      let blacklisted = this.configuration.blacklist.intersection(tags);
      if (blacklisted.size > 0) {
         console.log(`Hidden post #${entry.id} (blacklisted tags: ${blacklisted.values().toArray().join(", ")})`);
         data = null;
      }

      return data;
   }
}