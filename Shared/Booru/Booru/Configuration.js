// SPDX-License-Identifier: GPL-3.0-or-later

import { ArgumentError } from "../../../Dependencies/vistava.js/src/Errors/ArgumentError.js";
import { Assert } from "../../../Dependencies/vistava.js/src/Shared/Assert.js";
import { Authentication } from "./Authentication.js";
import { QueryShortcut } from "./QueryShortcut.js";

/**
 * @typedef {SourceConfiguration & {
 *  authentication: {
 *    apiKey:string,
 *    user:string
 *  }|undefined,
 *  hostname:string|undefined,
 *  shortcuts: {
 *    query:string,
 *    label:string,
 *    hidden:boolean|undefined
 *  }[]|undefined,
 *  homeQuery:string|undefined,
 *  blacklist:string|undefined
 * }} ConfigurationInit
 */

export class Configuration {
   get authentication() { return this.#authentication; }
   get hostname() { return this.#hostname; }
   get homeQuery() { return this.#homeQuery; }
   get blacklist() { return this.#blacklist; }
   get shortcuts() { return this.#shortcuts; }

   /** @type {Authentication} */
   #authentication;
   /** @type {string} */
   #hostname;
   /** @type {string} */
   #homeQuery;
   /** @type {Set<string>} */
   #blacklist;
   /** @type {QueryShortcut[]} */
   #shortcuts;

   /**
    * @typedef {import("../../../Dependencies/vistava.js/src/Shared/Source.js")
    * .SourceConfiguration} SourceConfiguration
    */

   /**
    * 
    * @param {ConfigurationInit} init 
    */
   constructor(init) {
      if (init.authentication != null) {
         Assert.string(init.authentication.user, "authentication.user", true);
         Assert.string(init.authentication.apiKey, "authentication.apiKey", true);
         this.#authentication = new Authentication(init.authentication.user,
            init.authentication.apiKey);
      } else {
         this.#authentication = new Authentication("", "");
      }

      Assert.ifDefined(init.hostname,
         () => Assert.stringNotEmptyOrWhitespacesOnly(init.hostname, "hostname", true), true);
      if (init.hostname?.toLowerCase().startsWith("http") || init.hostname?.endsWith("/")) {
         throw new ArgumentError("The hostname must be the domain name only without 'http' in " +
            "the front or trailing slashes.");
      }
      this.#hostname = init.hostname ?? "";

      Assert.ifDefined(init.homeQuery, () => Assert.string(init.homeQuery, "homeQuery", true), true);
      this.#homeQuery = init.homeQuery ?? "";

      Assert.ifDefined(init.blacklist, () => Assert.string(init.blacklist, "blacklist", true));
      if (init.blacklist != null) {
         this.#blacklist = new Set(init.blacklist.split(" "));
      } else {
         this.#blacklist = new Set();
      }

      Assert.ifDefined(init.shortcuts,
         () => Assert.arrayOfType(init.shortcuts, "object", "shortcuts", true), true);
      
      this.#shortcuts = [];
      if (init.shortcuts != null) {
         for (let i = 0; i < init.shortcuts.length; i++) {
            let shortcut = init.shortcuts[i];
            
            Assert.stringNotEmptyOrWhitespacesOnly(shortcut.query, `shortcuts[${i}].query`, true);
            Assert.stringNotEmptyOrWhitespacesOnly(shortcut.label, `shortcuts[${i}].label`, true);
            Assert.ifDefined(shortcut.hidden,
               () => Assert.boolean(shortcut.hidden, `shortcuts[${i}].hidden`, true), true);
            
            this.#shortcuts.push(new QueryShortcut(shortcut.query, shortcut.label, shortcut.hidden));
         }
      }
   }
}