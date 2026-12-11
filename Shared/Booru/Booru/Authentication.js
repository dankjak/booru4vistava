// SPDX-License-Identifier: GPL-3.0-or-later

import { Assert } from "../../../Dependencies/vistava.js/src/Shared/Assert.js";

export class Authentication {
   get user() { return this.#user; }
   get apiKey() { return this.#apiKey; }

   get isAnonymous() {
      return this.#user.trim().length === 0 || this.#apiKey.trim().length === 0;
   }

   /** @type {string} */
   #user;
   /** @type {string} */
   #apiKey;

   /**
    * @param {string} user
    * @param {string} apiKey
    */
   constructor(user, apiKey) {
      Assert.string(user, "user", true);
      Assert.string(apiKey, "apiKey", true);

      this.#user = user;
      this.#apiKey = apiKey;
   }

   /**
    * @param {object} headersObject 
    * @param {string} headerName 
    * @returns {boolean}
    */
   tryAddAsRequestHeader(headersObject, headerName = "Authorization") {
      if (!this.isAnonymous) {
         headersObject[headerName] = `Basic ${btoa(`${this.user}:${this.apiKey}`)}`;
         return true;
      } else {
         return false;
      }
   }

   /**
    * @param {URLSearchParams} urlSearchParams 
    * @param {string} [apiKeyFieldName="api_key"]
    * @param {string} [userFieldName="user_id"]
    * @returns {boolean}
    */
   tryAddAsUrlSearchParams(urlSearchParams, apiKeyFieldName = "api_key", userFieldName = "user_id") {
      if (!this.isAnonymous) {
         urlSearchParams.set(apiKeyFieldName, this.#apiKey);
         urlSearchParams.set(userFieldName, this.#user);
         return true;
      } else {
         return false;
      }
   }
}