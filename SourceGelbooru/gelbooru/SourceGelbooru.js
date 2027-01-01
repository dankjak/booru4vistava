// SPDX-License-Identifier: GPL-3.0-or-later

import { SourceBooru } from "./Booru/SourceBooru.js";
import { ContentRetrieverGelbooru } from "./ContentRetrieverGelbooru.js";

export default class SourceGelbooru extends SourceBooru {
   /**
    * @param {import("./Booru/Configuration.js").ConfigurationInit} configuration
    * @param {import("../../Dependencies/vistava.js/src/Shared/Source.js").SourceHostAppInfo} hostAppInfo
    */
   constructor(configuration, hostAppInfo) {
      super(configuration, hostAppInfo, ContentRetrieverGelbooru);
   }
}