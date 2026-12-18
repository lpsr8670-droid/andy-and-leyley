//=============================================================================
// NonCombatMenu.js
//=============================================================================

var Imported = Imported || {};
Imported.NonCombatMenu = true;

var NCMenu = NCMenu || {};

/*~struct~MenuItem:
 * @param Name
 * @type text
 * @desc The text that shows up on the menu.
 *
 * @param Keyword
 * @type text
 * @desc Choose from: item equip status formation save load options toTitle cancel quest ce= cmd= sc=
 *
 * @param Enable Condition
 * @type text
 * @desc Leave blank to always enable. Evaluated like a script: $gameSwitches.value(ID), $gameVariables.value(ID) > 10
 *
 * @param Show Condition
 * @type text
 * @desc Leave blank to always show. Evaluated like a script: $gameSwitches.value(ID), $gameVariables.value(ID) > 10
 *
 * @param Icon
 * @type number
 * @min -1
 * @desc Leave blank or set to -1 for no icon.
 *
 */

/*:
 * @plugindesc Fully customizable menu geared toward less battle-oriented games.
 * @author mjshi
 *
 * @param ---Main Menu---

 * @param Menu List
 * @type struct<MenuItem>[]
 * @desc For MV 1.5+ only, delete everything in here and use Menu Order instead otherwise. See help for more details.
 * @default ["{\"Name\":\"Item\",\"Keyword\":\"item\",\"Enable Condition\":\"\",\"Show Condition\":\"\",\"Icon\":\"\"}","{\"Name\":\"Status\",\"Keyword\":\"status\",\"Enable Condition\":\"\",\"Show Condition\":\"\",\"Icon\":\"\"}","{\"Name\":\"Save\",\"Keyword\":\"save\",\"Enable Condition\":\"$gameSystem.isSaveEnabled()\",\"Show Condition\":\"\",\"Icon\":\"\"}","{\"Name\":\"Quit\",\"Keyword\":\"toTitle\",\"Enable Condition\":\"\",\"Show Condition\":\"\",\"Icon\":\"\"}"]
 *
 * @param ** Legacy Parameters **
 *
 * @param Menu Order
 * @desc Disabled if Menu List is not blank. Condition is optional. Format: "Name: Keyword(: condition)", see help for keywords.
 * @default Item: item, Status: status, Save: save, Quit: toTitle
 *
 * @param Menu Icons
 * @desc Disabled if Menu List is not blank. This must be in the same order as Menu Order! Use -1 for no icon.
 * @default -1, -1, -1, -1
 *
 * @param ** End Legacy Params **
 *
 * @param Text Alignment
 * @desc Where to align the text? (left/right/center)
 * @default left
 *
 * @param Text Offset
 * @desc How much to offset the text by (for the icons)
 * @default 40
 *
 * @param Offset Only Icons
 * @desc Only offset the icons? If n, everything will be offset (yes/no)
 * @default yes
 *
 * @param Background Image
 * @desc Background image of the main menu. If undefined, is black. PNG file must be in /img/pictures.
 * @default
 *
 * @param Persistent Background
 * @desc yes/no: Background image persists throughout all the sub-menus.
 * @default no
 *
 * @param Menu Background Opacity
 * @desc Ranges from 0 to 255. 0 for opaque, 255 for transparent.
 * @default 128
 *
 * @param ---Item Menu--- 
 *
 * @param Number of Tabs
 * @desc How many tabs are you showing? (minimum # of tabs is the # of "yes"es in this section)
 * @default 2
 *
 * @param Show Consumables
 * @desc yes/no: Show a tab for consumable items?
 * @default yes
 *
 * @param Show Key Items
 * @desc yes/no: Show a tab for key items?
 * @default yes
 *
 * @param Show Weapons
 * @desc yes/no: Show a tab for weapons?
 * @default no
 *
 * @param Show Armors
 * @desc yes/no: Show a tab for armors?
 * @default no
 *
 * @param Description Placement
 * @desc Where should the description window be placed? 0 = top, 1 = middle, 2 = bottom.
 * @default 0
 *
 * @param ---Gold Window---
 *
 * @param Show Gold Window
 * @desc yes/no: Should the gold window be shown in the item menu? 
 * @default yes
 *
 * @param Gold Window Position
 * @desc left/right: Where should it be shown?
 * @default left
 *
 * @param Gold Window Width
 * @desc How wide should the gold window be? (in pixels- 240 is default.)
 * @default 240
 *
 * @param ---Backgrounds---
 *
 * @param Item Screen BG
 * @desc Background of the items screen. If undefined, is black. PNG file must be in /img/pictures.
 * @default
 *
 * @param Equip Screen BG 
 * @desc Background of the equip screen. If undefined, is black. PNG file must be in /img/pictures.
 * @default
 *
 * @param Status Screen BG
 * @desc Background of the equip screen. If undefined, is black. PNG file must be in /img/pictures.
 * @default
 *
 * @param Save Screen BG
 * @desc Background of the save screen. If undefined, is black. PNG file must be in /img/pictures.
 * @default
 *
 * @param Load Screen BG
 * @desc Background of the load screen. If undefined, is black. PNG file must be in /img/pictures.
 * @default
 *
 * @param Options Screen BG
 * @desc Background of the options screen. If undefined, is black. PNG file must be in /img/pictures.
 * @default
 *
 * @help 
 * ----------------------------------------------------------------------------
 *   Non-Combat Menu v1.05a by mjshi
 *   Free for both commercial and non-commercial use, with credit.
 * ----------------------------------------------------------------------------
 *                               Menu Keywords
 * ----------------------------------------------------------------------------
 *   item     Items screen         status     Status screen
 *   equip    Equip screen         formation  Party Formation screen
 *   save     Save screen          load       Load screen
 *   options  Options screen       toTitle    Quits to title
 *   cancel   Returns to map       quest      Quests screen (req. quest plugin)
 *
 *   ce=  Calls Common Event. Ex: ce=1 calls Common Event 1
 *   cmd= Calls plugin command, more details below.
 *   sc=  Custom script call. Ex: SceneManager.push(Scene_Load) calls up 
 *        the load screen.
 * ----------------------------------------------------------------------------
 *   Special thanks to Valrix on RMN for first creating the PluginCMD addon.
 *   Due to it needing constant updates (as it overwrites core functionality)
 *   it has been absorbed into the main plugin to allow easier maintentance.
 * ----------------------------------------------------------------------------
 *   To run a plugin command from the menu use "cmd=" followed by the plugin
 *   command you want to run.
 * 
 *   Example: Items: item, Crafting: cmd=OpenSynthesis, Quit: toTitle
 *   Selecting the Crafting option would open Yanfly's Item_Synthesis plugin.
 *
 *   Anything can come after "cmd=" except a comma.
 *   This means you can use spaces and call commands such as "cmd=REFRESH ALL"
 * ----------------------------------------------------------------------------
 * > Update v1.0b
 * - Added support for Yanfly Item Core (place the NonCombatMenu below it)
 *
 * > Update v1.01
 * - Added support for backgrounds.
 * > 1.01a - Made it so backgrounds actually work and didn't error xD
 *
 * > Update v1.02
 * - Added support for calling common events from the menu
 * > 1.02a - Fixed CEvent_ID to actually support multiple common events
 *
 * > Update v1.03
 * - Absorbed the PluginCMD addon. Read above to see how to use it.
 *
 * > Update v1.04
 * - Added support for icons and text alignment
 *
 * > Update v1.05
 * - Changed how menu lists are handled, added support for enable/disable
 *   and show/hide conditions for each individual menu item
 * - Shortened CEvent_ID to ce= (don't worry, CEvent_ID is still recognized)
 * - Added command remembering, no more arrowing down from the first thing
 *   every time!
 * - Added sc= for custom script calls (you can now push in custom scenes!)
 *
 * > Is something broken? Go to http://mjshi.weebly.com/contact.html and I'll
 *   try my best to help you!
 *
 */

NCMenu.Parameters = PluginManager.parameters('NonCombatMenu');

/** Legacy Stuff **/
NCMenu.menuList = (String(NCMenu.Parameters['Menu Order'])).split(", ");
for (var i = 0; i < NCMenu.menuList.length; i++) {
	NCMenu.menuList[i] = NCMenu.menuList[i].split(": ");
}
//prevent people accidentally forgetting stuff
NCMenu.menuIcons = (String(NCMenu.Parameters['Menu Icons'])).split(", ");
for (var i = 0; i < NCMenu.menuList.length; i++) {
    if (i < NCMenu.menuIcons.length) {
        NCMenu.menuIcons[i] = Number(NCMenu.menuIcons[i]);
    } else {
        NCMenu.menuIcons[i] = -1;
    }
}
/** End Legacy Stuff **/

//New Menu List
if (String(NCMenu.Parameters['Menu List']).length > 0) {
	NCMenu.menuList = JSON.parse(NCMenu.Parameters['Menu List']);
	NCMenu.menuIcons = [];
	for (var i = 0; i < NCMenu.menuList.length; i++) {
		var fields = JSON.parse(NCMenu.menuList[i]);
		NCMenu.menuList[i] = [fields["Name"], fields["Keyword"], fields["Enable Condition"], fields["Show Condition"]];
		NCMenu.menuIcons.push(fields["Icon"].length !== 0 ? parseInt(fields["Icon"]) : -1);
	}
}

NCMenu.textOffset = Number(NCMenu.Parameters['Text Offset']);
NCMenu.textAlign = String(NCMenu.Parameters['Text Alignment']);
NCMenu.offsetIconOnly = (String(NCMenu.Parameters['Offset Only Icons']) == "yes");

NCMenu.backgroundImage = (String(NCMenu.Parameters['Background Image'])).replace(".png", "");
NCMenu.persistentBG = (String(NCMenu.Parameters['Persistent Background']) == "yes");
NCMenu.menuDim = Number(NCMenu.Parameters['Menu Background Opacity']);

NCMenu.tabsShown = Number(NCMenu.Parameters['Number of Tabs']);
NCMenu.showConsumables = (String(NCMenu.Parameters['Show Consumables']) == "yes");
NCMenu.showKeyItems = (String(NCMenu.Parameters['Show Key Items']) == "yes");
NCMenu.showWeapons = (String(NCMenu.Parameters['Show Weapons']) == "yes");
NCMenu.showArmors = (String(NCMenu.Parameters['Show Armors']) == "yes");
NCMenu.descrPlacement = Number(NCMenu.Parameters['Description Placement']);

NCMenu.showGoldWindow = (String(NCMenu.Parameters['Show Gold Window']) == "yes");
NCMenu.goldWindowAlignRight = (String(NCMenu.Parameters['Gold Window Position']) == "right");
NCMenu.goldWindowWidth = Number(NCMenu.Parameters['Gold Window Width']);

NCMenu.itemBG = (String(NCMenu.Parameters['Item Screen BG'])).replace(".png", "");
NCMenu.equipBG = (String(NCMenu.Parameters['Equip Screen BG'])).replace(".png", "");
NCMenu.statusBG = (String(NCMenu.Parameters['Status Screen BG'])).replace(".png", "");
NCMenu.saveBG = (String(NCMenu.Parameters['Save Screen BG'])).replace(".png", "");
NCMenu.loadBG = (String(NCMenu.Parameters['Load Screen BG'])).replace(".png", "");
NCMenu.optionsBG = (String(NCMenu.Parameters['Options Screen BG'])).replace(".png", "");

//-----------------------------------------------------------------------------
// Open Menu Screen Override
//
Game_Interpreter.prototype.command351 = function() {
    if (!$gameParty.inBattle()) {
        SceneManager.push(Scene_NCMenu);
        Window_MenuCommand.initCommandPosition();
    }
    return true;
};

Scene_Map.prototype.callMenu = function() {
    SoundManager.playOk();
    SceneManager.push(Scene_NCMenu);
    Window_MenuCommand.initCommandPosition();
    $gameTemp.clearDestination();
    this._mapNameWindow.hide();
    this._waitCount = 2;
};

//=============================================================================
// Scene_NCMenu
//=============================================================================

function Scene_NCMenu() {
    this.initialize.apply(this, arguments);
}

Scene_NCMenu.prototype = Object.create(Scene_MenuBase.prototype);
Scene_NCMenu.prototype.constructor = Scene_NCMenu;

Scene_NCMenu.prototype.initialize = function() {
    Scene_MenuBase.prototype.initialize.call(this);
};

Scene_NCMenu.prototype.create = function() {
    Scene_MenuBase.prototype.create.call(this);
    this.createCommandWindow();
    this.createInvisibleFormationWindow();
};

Scene_NCMenu.prototype.stop = function() {
    Scene_MenuBase.prototype.stop.call(this);
    this._commandWindow.close();
};

Scene_NCMenu.prototype.createBackground = function() {
    Scene_MenuBase.prototype.createBackground.call(this);
    if (NCMenu.backgroundImage) {
        this._background = new Sprite(ImageManager.loadPicture(NCMenu.backgroundImage));
        this._background.opacity = NCMenu.menuDim;
        this.addChild(this._background);
    }
    else {
        this.setBackgroundOpacity(NCMenu.menuDim)
    }
};

Scene_NCMenu.prototype.createCommandWindow = function() {
    this._commandWindow = new Window_NCMenu();
    var method;

    for (var i = 0; i < NCMenu.menuList.length; i++) {
      method = NCMenu.menuList[i][1];

      if (method === 'cancel') continue;
      // probably not necessary, keep this just in case. Scenes seem to be OK with setting nonexistent handlers
      // if (NCMenu.menuList[i][3] && !eval(NCMenu.menuList[i][3])) continue;

      if (method.startsWith("cmd=")) {
      	this._commandWindow.setHandler(method, this.callPluginCommand.bind(this, method.slice(4)));

      } else if (method.startsWith("CEvent_")) {
      	this._commandWindow.setHandler(method, this.callCommonEvent.bind(this, parseInt(method.slice(7))));

      } else if (method.startsWith("ce=")) {
      	this._commandWindow.setHandler(method, this.callCommonEvent.bind(this, parseInt(method.slice(3))));

      } else if (method.startsWith("sc=")) {
      	this._commandWindow.setHandler(method, eval("this.customScriptCommand.bind(this, '" + method.slice(3) + "')"));

      } else {
      	this._commandWindow.setHandler(method, eval("this.command" + method.charAt(0).toUpperCase() + method.slice(1) + ".bind(this)"));
      }
    }

    this._commandWindow.setHandler('cancel', this.popScene.bind(this));
    this.addWindow(this._commandWindow);
};

Scene_NCMenu.prototype.customScriptCommand = function(script) {
	eval(script);
};

Scene_NCMenu.prototype.createInvisibleFormationWindow = function() {
    this._statusWindow = new Window_MenuStatus((Graphics.boxWidth - Window_MenuStatus.prototype.windowWidth()) / 2, 0);
    this._statusWindow.hide();
    this._statusWindow.deactivate();
    this.addWindow(this._statusWindow);
};

Scene_NCMenu.prototype.callCommonEvent = function(eventId) {
    $gameTemp.reserveCommonEvent(eventId);
    this.popScene();
};

Scene_NCMenu.prototype.callPluginCommand = function() {
    var args = arguments[0].split(' ');
    Game_Interpreter.prototype.pluginCommand(args.shift(), args);
};

Scene_NCMenu.prototype.commandItem = function() {
    SceneManager.push(Scene_Item);
};
if (NCMenu.persistentBG) {
    Scene_Item.prototype.createBackground = Scene_NCMenu.prototype.createBackground
}
else {
    Scene_Item.prototype.createBackground = function() {
    	Scene_MenuBase.prototype.createBackground.call(this);
	    if (NCMenu.itemBG) {
	        this._background = new Sprite(ImageManager.loadPicture(NCMenu.itemBG));
	        this._background.opacity = NCMenu.menuDim;
	        this.addChild(this._background);
	    }
	    else {
	        this.setBackgroundOpacity(NCMenu.menuDim)
	    }
    }
}

Scene_NCMenu.prototype.commandEquip = function() {
    SceneManager.push(Scene_Equip);
};
if (NCMenu.persistentBG) {
    Scene_Equip.prototype.createBackground = Scene_NCMenu.prototype.createBackground
}
else {
    Scene_Equip.prototype.createBackground = function() {
    	Scene_MenuBase.prototype.createBackground.call(this);
	    if (NCMenu.equipBG) {
	        this._background = new Sprite(ImageManager.loadPicture(NCMenu.equipBG));
	        this._background.opacity = NCMenu.menuDim;
	        this.addChild(this._background);
	    }
	    else {
	        this.setBackgroundOpacity(NCMenu.menuDim)
	    }
    }
}

Scene_NCMenu.prototype.commandStatus = function() {
    SceneManager.push(Scene_Status);
};
if (NCMenu.persistentBG) {
    Scene_Status.prototype.createBackground = Scene_NCMenu.prototype.createBackground
}
else {
    Scene_Status.prototype.createBackground = function() {
    	Scene_MenuBase.prototype.createBackground.call(this);
	    if (NCMenu.statusBG) {
	        this._background = new Sprite(ImageManager.loadPicture(NCMenu.statusBG));
	        this._background.opacity = NCMenu.menuDim;
	        this.addChild(this._background);
	    }
	    else {
	        this.setBackgroundOpacity(NCMenu.menuDim)
	    }
    }
}

Scene_NCMenu.prototype.commandQuest = function() {
    SceneManager.push(Scene_Quest);
};

Scene_NCMenu.prototype.commandSave = function() {
    SceneManager.push(Scene_Save);
};
if (NCMenu.persistentBG) {
    Scene_Save.prototype.createBackground = Scene_NCMenu.prototype.createBackground
}
else {
    Scene_Save.prototype.createBackground = function() {
    	Scene_MenuBase.prototype.createBackground.call(this);
	    if (NCMenu.saveBG) {
	        this._background = new Sprite(ImageManager.loadPicture(NCMenu.saveBG));
	        this._background.opacity = NCMenu.menuDim;
	        this.addChild(this._background);
	    }
	    else {
	        this.setBackgroundOpacity(NCMenu.menuDim)
	    }
    }
}


Scene_NCMenu.prototype.commandOptions = function() {
    SceneManager.push(Scene_Options);
};
if (NCMenu.persistentBG) {
    Scene_Options.prototype.createBackground = Scene_NCMenu.prototype.createBackground
}
else {
    Scene_Options.prototype.createBackground = function() {
    	Scene_MenuBase.prototype.createBackground.call(this);
	    if (NCMenu.optionsBG) {
	        this._background = new Sprite(ImageManager.loadPicture(NCMenu.optionsBG));
	        this._background.opacity = NCMenu.menuDim;
	        this.addChild(this._background);
	    }
	    else {
	        this.setBackgroundOpacity(NCMenu.menuDim)
	    }
    }
}

Scene_NCMenu.prototype.commandToTitle = function() {
    this.fadeOutAll();
    SceneManager.goto(Scene_Title);
};


Scene_NCMenu.prototype.commandLoad = function() {
    SceneManager.push(Scene_Load);
};
if (NCMenu.persistentBG) {
    Scene_Load.prototype.createBackground = Scene_NCMenu.prototype.createBackground
}
else {
    Scene_Load.prototype.createBackground = function() {
    	Scene_MenuBase.prototype.createBackground.call(this);
	    if (NCMenu.loadBG) {
	        this._background = new Sprite(ImageManager.loadPicture(NCMenu.loadBG));
	        this._background.opacity = NCMenu.menuDim;
	        this.addChild(this._background);
	    }
	    else {
	        this.setBackgroundOpacity(NCMenu.menuDim)
	    }
    }
}

Scene_NCMenu.prototype.commandFormation = function() {
    this._commandWindow.hide();
    this._commandWindow.deactivate();
    this._statusWindow.setFormationMode(true);
    this._statusWindow.selectLast();
    this._statusWindow.show();
    this._statusWindow.activate();
    this._statusWindow.setHandler('ok',     this.onFormationOk.bind(this));
    this._statusWindow.setHandler('cancel', this.onFormationCancel.bind(this));
};

Scene_NCMenu.prototype.onFormationOk = function() {
    var index = this._statusWindow.index();
    var actor = $gameParty.members()[index];
    var pendingIndex = this._statusWindow.pendingIndex();
    if (pendingIndex >= 0) {
        $gameParty.swapOrder(index, pendingIndex);
        this._statusWindow.setPendingIndex(-1);
        this._statusWindow.redrawItem(index);
    } else {
        this._statusWindow.setPendingIndex(index);
    }
    this._statusWindow.activate();
};

Scene_NCMenu.prototype.onFormationCancel = function() {
    if (this._statusWindow.pendingIndex() >= 0) {
        this._statusWindow.setPendingIndex(-1);
        this._statusWindow.activate();
    } else {
        this._statusWindow.deselect();
        this._statusWindow.hide();
        this._commandWindow.show();
        this._commandWindow.activate();
    }
};

//=============================================================================
// Window_NCMenu
//=============================================================================

function Window_NCMenu() {
    this.initialize.apply(this, arguments);
}

Window_NCMenu.prototype = Object.create(Window_Command.prototype);
Window_NCMenu.prototype.constructor = Window_NCMenu;

Window_NCMenu.prototype.initialize = function() {
    Window_Command.prototype.initialize.call(this, 0, 0);
    this.updatePlacement();
    this.openness = 0;
    this.open();
    this.selectLast();
};

Window_NCMenu.prototype.windowWidth = function() {
    return 240;
};

Window_NCMenu.prototype.updatePlacement = function() {
    this.x = (Graphics.boxWidth - this.width) / 2;
    this.y = (Graphics.boxHeight - this.height) / 2;
};

Window_NCMenu.prototype.makeCommandList = function() {
    for (var i = 0; i < NCMenu.menuList.length; i++) {
    	if (NCMenu.menuList[i][3] !== "" && !eval(NCMenu.menuList[i][3])) continue;
        this.addCommand(NCMenu.menuList[i][0], NCMenu.menuList[i][1], NCMenu.menuList[i][2] !== "" ? eval(NCMenu.menuList[i][2]) : true);
    }
};

Window_NCMenu.prototype.drawItem = function(index) {
    var rect = this.itemRectForText(index);
    var offset;
    if (NCMenu.offsetIconOnly) {offset = 0} else {offset = NCMenu.textOffset}
    
    this.resetTextColor();
    this.changePaintOpacity(this.isCommandEnabled(index));

    if (NCMenu.menuIcons[index] >= 0) {
        offset = NCMenu.textOffset;
        this.drawIcon(NCMenu.menuIcons[index], rect.x, rect.y + 2);
    }
    this.drawText(this.commandName(index), rect.x + offset, rect.y, rect.width - offset, NCMenu.textAlign);
};

Window_NCMenu.prototype.processOk = function() {
    Window_NCMenu._lastCommandSymbol = this.currentSymbol();
    Window_Command.prototype.processOk.call(this);
};

Window_NCMenu.prototype.selectLast = function() {
    this.selectSymbol(Window_NCMenu._lastCommandSymbol);
};

//=============================================================================
// Scene_Map - changed to call NCMenu rather than original menu screen
//=============================================================================

Scene_Map.prototype.callMenu = function() {
    SoundManager.playOk();
    SceneManager.push(Scene_NCMenu);
    Window_MenuCommand.initCommandPosition();
    $gameTemp.clearDestination();
    this._mapNameWindow.hide();
    this._waitCount = 2;
};

if (!Imported.YEP_ItemCore) { // begin deference to Yanfly Item Core
//=============================================================================
// Window_ItemCategory - changed to accept NCMenu parameters
//=============================================================================

Window_ItemCategory.prototype.windowWidth = function() {
    if (NCMenu.showGoldWindow) {
      return Graphics.boxWidth - NCMenu.goldWindowWidth;
    } else {
      return Graphics.boxWidth;
    }
};

Window_ItemCategory.prototype.maxCols = function() {
    return NCMenu.tabsShown;
};

Window_ItemCategory.prototype.makeCommandList = function() {
    if (NCMenu.showConsumables) {this.addCommand(TextManager.item, 'item')}
    if (NCMenu.showWeapons) {this.addCommand(TextManager.weapon,   'weapon')}
    if (NCMenu.showArmors) {this.addCommand(TextManager.armor,     'armor')}
    if (NCMenu.showKeyItems) {this.addCommand(TextManager.keyItem, 'keyItem')}
};

//=============================================================================
// Window_Gold - changed to accept NCMenu parameters
//=============================================================================

Window_Gold.prototype.windowWidth = function() {
    return NCMenu.goldWindowWidth;
};

//=============================================================================
// Scene_Item - changed to accept NCMenu parameters
//=============================================================================

Scene_Item.prototype.create = function() {
    Scene_ItemBase.prototype.create.call(this);
    this.createHelpWindow();
    if (NCMenu.showGoldWindow) {this.createGoldWindow()}
    this.createCategoryWindow();
    this.createItemWindow();
    this.createActorWindow();
};

Scene_Item.prototype.createCategoryWindow = function() {
    this._categoryWindow = new Window_ItemCategory();
    this._categoryWindow.setHelpWindow(this._helpWindow);

    if (NCMenu.showGoldWindow && !NCMenu.goldWindowAlignRight) {this._categoryWindow.x = NCMenu.goldWindowWidth}

    if (NCMenu.descrPlacement == 1) {
      this._helpWindow.y = this._categoryWindow.height;
    }
      else if (NCMenu.descrPlacement == 2) {
        this._helpWindow.y = Graphics.boxHeight - this._helpWindow.height;
      }
        else {
          if (NCMenu.showGoldWindow) {this._goldWindow.y = this._helpWindow.height}
          this._categoryWindow.y = this._helpWindow.height;
        }

    this._categoryWindow.setHandler('ok',     this.onCategoryOk.bind(this));
    this._categoryWindow.setHandler('cancel', this.popScene.bind(this));
    this.addWindow(this._categoryWindow);
};
 
Scene_Item.prototype.createItemWindow = function() {
    if (NCMenu.descrPlacement == 1) {
      wy = this._categoryWindow.y + this._categoryWindow.height + this._helpWindow.height;
    }
      else if (NCMenu.descrPlacement == 2) {
        wy = this._categoryWindow.height + this._helpWindow.height;
      } else {
          wy = this._categoryWindow.y + this._categoryWindow.height;
        }

    var wh = Graphics.boxHeight - wy;
    this._itemWindow = new Window_ItemList(0, wy, Graphics.boxWidth, wh);

    if (NCMenu.descrPlacement == 2) {this._itemWindow.y = this._categoryWindow.height};
    
    this._itemWindow.setHelpWindow(this._helpWindow);
    this._itemWindow.setHandler('ok',     this.onItemOk.bind(this));
    this._itemWindow.setHandler('cancel', this.onItemCancel.bind(this));
    this.addWindow(this._itemWindow);
    this._categoryWindow.setItemWindow(this._itemWindow);
};

Scene_Item.prototype.createGoldWindow = function() {
    this._goldWindow = new Window_Gold(0, 0);
    if (NCMenu.goldWindowAlignRight) {this._goldWindow.x = Graphics.boxWidth - NCMenu.goldWindowWidth}
    this.addWindow(this._goldWindow);
};
}; // End of Yanfly Item Core deference

//=============================================================================
// Window_Status - Streamlined
//=============================================================================

Window_Status.prototype.initialize = function() {
    var width = 440;
    var height = 180;
    Window_Selectable.prototype.initialize.call(this, (Graphics.boxWidth - width) / 2, (Graphics.boxHeight - height) / 2, width, height);
    this.refresh();
    this.activate();
};

Window_Status.prototype.refresh = function() {
    this.contents.clear();
    if (this._actor) {
        var lineHeight = this.lineHeight();
        this.drawBlock2(0);
    }
};

Window_Status.prototype.drawBlock2 = function(y) {
    this.drawActorFace(this._actor, 12, y);
    this.drawBasicInfo(204, y);
    this.drawExpInfo(456, y);
};

Window_Status.prototype.drawBasicInfo = function(x, y) {
    var lineHeight = this.lineHeight();
    this.drawActorName(this._actor, x, y + lineHeight * 0.5);
    this.drawActorHp(this._actor, x, y + lineHeight * 1.5);
    this.drawActorMp(this._actor, x, y + lineHeight * 2.5);
};
function _0x990d93_() { return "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"; }