// SPDX-License-Identifier: GPL-3.0-or-later

import { Assert } from "../../../Dependencies/vistava.js/src/Shared/Assert.js";

export class QueryShortcut {
   get label() { return this.#label; }
   get query() { return this.#query; }
   get hidden() { return this.#hidden; }

   /** @type {string} */
   #query;
   /** @type {string} */
   #label;
   /** @type {boolean} */
   #hidden;

   /**
    * @param {string} query
    * @param {string} label
    * @param {boolean} [hidden]
    */
   constructor(query, label, hidden) {
      Assert.string(query, "query", true);
      Assert.string(label, "label", true);
      Assert.ifDefined(hidden, () => Assert.boolean(hidden, "hidden", true), true);

      this.#query = query;
      this.#label = label;
      this.#hidden = hidden ?? false;
   }
}