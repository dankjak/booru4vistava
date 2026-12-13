// SPDX-License-Identifier: GPL-3.0-or-later

import { SourceBooru } from "./Booru/SourceBooru.js";
import { ContentRetrieverE621 } from "./ContentRetrieverE621.js";

export const SourceE621Identifier = "e621";

export default class SourceE621 extends SourceBooru {
   /**
    * @param {import("./Booru/Configuration.js").ConfigurationInit} configuration
    * @param {import("../../Dependencies/vistava.js/src/Shared/Source.js").SourceHostAppInfo} hostAppInfo
    */
   constructor(configuration, hostAppInfo) {
      super(configuration, hostAppInfo, ContentRetrieverE621);
   }
}