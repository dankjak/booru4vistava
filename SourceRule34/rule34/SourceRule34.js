// SPDX-License-Identifier: GPL-3.0-or-later

import { SourceBooru } from "./Booru/SourceBooru.js";
import { ContentRetrieverRule34 } from "./ContentRetrieverRule34.js";

export default class SourceRule34 extends SourceBooru {
   /**
    * @param {import("./Booru/Configuration.js").ConfigurationInit} configuration
    * @param {import("../../Dependencies/vistava.js/src/Shared/Source.js").SourceHostAppInfo} hostAppInfo
    */
   constructor(configuration, hostAppInfo) {
      super(configuration, hostAppInfo, ContentRetrieverRule34);
   }
}