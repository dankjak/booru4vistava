// SPDX-License-Identifier: GPL-3.0-or-later

import { SourceBooru } from "./Booru/SourceBooru.js";
import { ContentRetrieverDanbooru } from "./ContentRetrieverDanbooru.js";

export default class SourceDanbooru extends SourceBooru {
   /**
    * @param {import("./Booru/Configuration.js").ConfigurationInit} configuration
    * @param {import("../../Dependencies/vistava.js/src/Shared/Source.js").SourceHostAppInfo} hostAppInfo
    */
   constructor(configuration, hostAppInfo) {
      super(configuration, hostAppInfo, ContentRetrieverDanbooru);
   }
}