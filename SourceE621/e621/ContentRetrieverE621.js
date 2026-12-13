// SPDX-License-Identifier: GPL-3.0-or-later

import { MediaTypes } from "../../Dependencies/vistava.js/src/Shared/MediaTypes.js";
import { Configuration } from "./Booru/Configuration.js";
import { ContentRetriever } from "./Booru/ContentRetriever.js";

const apiEndpointPosts = "posts.json";
const apiEndpointFavorites = "favorites.json";
const headerUserAgent = "e621 extension for Vistava/1.0 (by dankjak)";

/**
 * @extends {ContentRetriever<Configuration, Post>}
 */
export class ContentRetrieverE621 extends ContentRetriever {
   /**
    * @typedef {object} Post
    * @property {number} id
    * @property {string} created_at
    * @property {string} updated_at
    * @property {FileSources} files
    * @property {string[]} tags
    */

   /**
    * @typedef {object} FileSources
    * @property {SourceMeta} [meta]
    * @property {FileSource} original
    * @property {FileSource} preview
    * @property {FileSource} [sample]
    */

   /**
    * @typedef {object} SourceMeta
    * @property {number} duration
    * @property {string} ext
    * @property {boolean} hasSample
    * @property {string} md5
    * @property {number} size
    */

   /**
    * @typedef {object} FileSource
    * @property {number} width
    * @property {number} height
    * @property {string} [url]
    * @property {string} [jpg]
    * @property {string} [webp]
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

      let pathname = apiEndpointPosts;
      let currentUserFavoritesToken = this.configuration.authentication.isAnonymous ?
         null : `fav:${this.configuration.authentication.user}`;      
      if (currentUserFavoritesToken !== null && this.query === currentUserFavoritesToken) {
         pathname = apiEndpointFavorites;
         query = "";
      }

      let searchParams = this.buildDefaultUrlSearchParams(page + 1, query, p => p.set("v2", "true"));

      let url = `https://${this.configuration.hostname}/${pathname}?${searchParams}`;
      let headers = { "User-Agent": headerUserAgent };
      this.configuration.authentication.tryAddAsRequestHeader(headers);

      return { url, init: { headers } };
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
         mediaUrl: entry.files.original.url,
         mediaType: entry.files.original.url != null ?
            MediaTypes.getFileTypeFromUrl(entry.files.original.url) : null,
         mediaPreviewUrl: entry.files.sample?.jpg,
         mediaPreviewType: entry.files.sample?.jpg != null ?
            MediaTypes.getFileTypeFromUrl(entry.files.sample.jpg) : null,
         mediaDuration: entry.files.meta?.duration,
         thumbnailUrl: entry.files.preview.jpg,
         thumbnailType: entry.files.preview.jpg != null ?
            MediaTypes.getFileTypeFromUrl(entry.files.preview.jpg) : null,
         sourceUrl: `https://${this.configuration.hostname}/posts/${entry.id}`
      };

      let tags = new Set(entry.tags);
      let blacklisted = this.configuration.blacklist.intersection(tags);
      if (blacklisted.size > 0) {
         console.log(`Hidden post #${entry.id} (blacklisted tags: ${blacklisted.values().toArray().join(", ")})`);
         data = null;
      }

      return data;
   }
}