// SPDX-License-Identifier: GPL-3.0-or-later

import { Dialog } from "../../../Dependencies/vistava.js/src/Components/Dialog/Dialog.js";
import { AbstractMemberNotImplementedError } from "../../../Dependencies/vistava.js/src/Errors/AbstractMemberNotImplementedError.js";
import { RateLimiter } from "../../../Dependencies/vistava.js/src/Shared/RateLimiter.js";
import { SourceSegmentedContentRetriever } from "../../../Dependencies/vistava.js/src/Shared/SourceSegmented.js";
import { Configuration } from "./Configuration.js";

export const UserInputToken = "%user%";

/**
 * @typedef {object} ContentRetrieverRequest
 * @property {string} url
 * @property {RequestInit} init
 */

/**
 * A base class for retrieving content from Booru-based image boards.
 * Must override {@link convertEntryToTileValue} and {@link buildRequestAsync}.
 * @template {Configuration} TConfig
 * @template TPost
 * @extends {SourceSegmentedContentRetriever<TileValueInitializer?>}
 */
export class ContentRetriever extends SourceSegmentedContentRetriever {
   get pageLength() { return 100; }
   get configuration() { return this.#configuration; }
   get hostAppInfo() { return this.#hostAppInfo; }

   /** @protected */
   get isHomeQuery() { return this.query.trim().length === 0; }
   /** @readonly @protected @type {string} */
   get userInputToken() { return "%user%"; }

   /** @readonly @type {RateLimiter} */
   #rateLimiter = new RateLimiter(1000);
   /** @readonly @type {TConfig} */
   #configuration;
   /** @readonly @type {SourceHostAppInfo} */
   #hostAppInfo;

   /** @type {string?} */
   #userInput = null;
   /** @type {string?} */
   #proxyUrl;

   /**
    * @typedef {import(
    * "../../../Dependencies/vistava.js/src/Components/TileGrid/Shared/TileValue.js")
    * .TileValueInitializer} TileValueInitializer
    */

   /**
    * @typedef {import("../../../Dependencies/vistava.js/src/Shared/Source.js").SourceHostAppInfo} SourceHostAppInfo
    */

   /**
    * @param {string} query
    * @param {TConfig} configuration
    * @param {SourceHostAppInfo} hostAppInfo
    */
   constructor(query, configuration, hostAppInfo) {
      super(query);
      this.#configuration = configuration;
      this.#hostAppInfo = hostAppInfo;

      if (hostAppInfo.hostAppApiUrl != null) {
         this.#proxyUrl = hostAppInfo.hostAppApiUrl;
         if (!this.#proxyUrl.endsWith("/")) {
            this.#proxyUrl += "/";
         }
         this.#proxyUrl += "proxy/page?url="
      } else {
         this.#proxyUrl = null;
      }
   }

   /**
    * @abstract
    * @protected
    * @param {TPost} entry
    * @returns {TileValueInitializer?}
    */
   convertEntryToTileValue(entry) {
      throw new AbstractMemberNotImplementedError("convertEntryToTileValue");
   }

   /**
    * @abstract
    * @protected
    * @param {number} page 
    * @returns {Promise<ContentRetrieverRequest>}
    */
   buildRequestAsync(page) {
      throw new AbstractMemberNotImplementedError("buildRequestAsync");
   }

   /**
    * @override
    * @param {number} page
    * @returns {Promise<(TileValueInitializer|null)[]>}
    */
   async getPageTilesAsync(page) {     
      let request = await this.buildRequestAsync(page);

      let response = null;
      let responseInfo = "";
      try {
         response = await this.#rateLimiter.executeThrottledAsync(
            async () => await fetch(request.url, request.init));
         responseInfo = response.statusText;
      } catch (error) {
         responseInfo = new String(error).toString();
      }
      
      if (response === null) {
         await this.showErrorDialogAsync(0, responseInfo);
         throw new Error(`The API request failed (error: ${responseInfo})`);
      } else if (!response.ok) {
         await this.showErrorDialogAsync(response.status, responseInfo);
         throw new Error(`The API request failed (code ${response.status})`);
      } else {
         try {
            /** @type {TPost[]?} */
            let responseJson = await response.json();
            let tileValues = this.getPostsFromApiResponse(responseJson)
               .map(i => this.convertEntryToTileValue(i)) ?? [];
            return tileValues;
         } catch (error) {
            await this.showErrorDialogAsync(-1, `${error}`);
            throw new Error(`The API response was invalid or couldn't be processed. ${error}`);
         }
      }
   }

   /**
    * @virtual
    * @param {any} apiResponse 
    * @returns {TPost[]}
    */
   getPostsFromApiResponse(apiResponse) {
      return apiResponse ?? [];
   }

   /**
    * @protected
    * @returns {Promise<string>}
    */
   async getUserInputAsync() {
      await this.#ensureUserInputRequestedAsync();
      return this.#userInput ?? "";
   }

   /**
    * Replaces the {@link UserInputToken} in a query string with the input from the user.
    * If the input wasn't requested yet, a dialog will be spawned (but only once).
    * @param {string} [query] The query to replace the {@link UserInputToken} in. If undefined,
    * the current query (or home query) will be used.
    * @returns {Promise<string>}
    */
   async getQueryWithUserInputAsync(query) {
      let userInput = await this.getUserInputAsync();
      query ??= this.isHomeQuery ? this.configuration.homeQuery : this.query;
      query = query.replaceAll(this.userInputToken, userInput);
      return query;
   }

   /**
    * @virtual
    * @returns {Promise<TileValueInitializer[]>}
    */
   getPrefixTilesAsync() {
      /** @type {TileValueInitializer[]} */
      let shortcuts = [];
      if (this.isHomeQuery) {
         for (let shortcut of this.#configuration.shortcuts) {
            if (!shortcut.hidden) {
               shortcuts.push({
                  label: shortcut.label,
                  type: "LinkedCollection",
                  queryTarget: shortcut.query
               });
            }
         }
      } else {
         shortcuts.push({
            type: "ParentCollection",
            queryTarget: ""
         });
      }

      return Promise.resolve(shortcuts);      
   }

   /**
    * @param {number} page 
    * @param {string} tags 
    * @param {(params:URLSearchParams)=>void} [init]
    * @param {string} [pageParamName="page"] 
    */
   buildDefaultUrlSearchParams(page, tags, init, pageParamName = "page") {
      let searchParams = new URLSearchParams();
      searchParams.set(pageParamName, page.toString());
      searchParams.set("limit", this.pageLength.toString());
      searchParams.set("tags", tags);
      init?.(searchParams);
      return searchParams;
   }

   /**
    * @protected
    * @virtual
    * @param {number} status 
    * @param {string} statusInfo
    * @returns {Promise<void>}
    */
   async showErrorDialogAsync(status, statusInfo) {
      if (status === 401) {
         await Dialog.showErrorAsync("The remote server rejected the request due to your " +
            "authorization info being invalid.\nPlease make sure you provided a valid API key and " +
            "user in the configuration of this extension, restart Vistava and try again.",
            "Authorization failed", ["OK"]);
      } else if (status === 429) {
         await Dialog.showErrorAsync("The remote server rejected the request due to excessive " +
            "requests associated with your API key/IP address.\nPlease try again later.",
            "Rate limit exceeded", ["OK"]);
      } else if (status >= 500) {
         await Dialog.showErrorAsync("The remote server failed processing the request " +
            `(status ${status}).\n` + "The servers might be overloaded, down for maintenance " +
            "or the connection couldn't be established.\nPlease try again later.",
            "Server error", ["OK"]);
      } else {
         let errorDetails = statusInfo?.length > 0 ? ("\nDetails: " + statusInfo) : "";
         await Dialog.showErrorAsync("An unknown error ocurred and no content could be displayed " +
            `for the specified request (status ${status}).\nPlease try a different query or ` +
            `contact the extension developer for help if the error persists.${errorDetails}`,
            "Unknown error", ["OK"]);
      }
   }

   /**
    * @protected
    * @param {string?} url 
    * @returns {string?}
    */
   tryGetProxiedUrl(url) {
      if (this.#proxyUrl != null && url != null) {
         return `${this.#proxyUrl}${encodeURIComponent(url)}`;
      } else {
         return url;
      }
   }

   async #ensureUserInputRequestedAsync() {
      if (this.#userInput === null) {
         if (this.query.includes(UserInputToken)) {
            this.#userInput = (await Dialog.showInputDialogAsync("Please enter the tags to search " +
               "for in the field below and confirm to start the search:", "Enter search tags",
               ["OK", "Cancel"])).textInput ?? "";
         } else {
            this.#userInput = "";
         }
      }
   }
}