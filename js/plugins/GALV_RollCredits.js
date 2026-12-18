//-----------------------------------------------------------------------------
//  Galv's Roll Credits
//-----------------------------------------------------------------------------
//  For: RPGMAKER MV
//  GALV_RollCredits.js
//-----------------------------------------------------------------------------
//  2017-08-08 - Version 1.5 - fixed casing issues with file references
//  2017-06-02 - Version 1.4 - fixed bug when using title screen credit option
//  2017-05-01 - Version 1.3 - added code to wait for txt file to finish load
//                             before running scene (in hope of fixing issue
//                             some people seem to have).
//  2016-09-07 - Version 1.2 - added touch to skip credit blocks
//                             added music setting for title credits
//  2016-09-01 - Version 1.1 - force windowskin to 0 opacity in case another
//                             plugin changes that opacity
//  2016-07-14 - Version 1.0 - release
//-----------------------------------------------------------------------------
// Terms can be found at:
// galvs-scripts.com
//-----------------------------------------------------------------------------

var Imported = Imported || {};
Imported.Galv_RollCredits = true;

var Galv = Galv || {};            // Galv's main object
Galv.CRED = Galv.CRED || {};        // Galv's stuff

//-----------------------------------------------------------------------------
/*:
 * @plugindesc (v.1.5) A plugin that calls a new scene to display scrolling information located in an external text file.
 * 
 * @author Galv - galvs-scripts.com
 *
 * @param Folder
 * @desc The folder name in your project where the Credits.txt file is located.
 * @default data
 *
 * @param Skippable
 * @desc true or false if cancel button skips all blocks and closes scene
 * @default true
 *
 * @param Block Skipping
 * @desc true or false if okay button skips current block to show next block
 * @default true
 *
 * @param Title Menu
 * @desc Text that appears in the title menu. Make blank to not show in title menu.
 * @default Credits
 *
 * @param Title Credits Music
 * @desc Music that plays when the credits are run from the title scene
 * @default
 * 
 *
 * @help
 *   Galv's Roll Credits
 * ----------------------------------------------------------------------------
 * This plugin uses external text files to control what text is displayed when
 * calling a "Roll Credits" style scene. This text file contains tags to set
 * how text blocks will display (eg. scroll or fade in/out).
 *
 * REQUIRED TAGS:
 * Text must be placed inside the following tag and you can have multiple of
 * these tages in the same .txt file to make each block of text display in
 * a different way.
 *
 *     <block:time,scroll,fadeIn,fadeOut,ypos,align,image>
 *     your text here
 *     </block>
 *
 * time    = amount of time text within tag is displayed before the next tag.
 *           this can be -1 for auto
 * scroll  = how fast the text scrolls. negative for up, positive for down
 * fadeIn  = how fast the tag text fades in (make this 255 to instant appear)
 * fadeOut = how fast the tag text fades out (255 to instant disappear)
 * ypos    = the starting y position of the block of text on screen. This can
 *           be a pixel value or you can use offtop or offbot to have the text
 *           begind offscreen (so you can scroll it on)
 * align   = left,center or right
 * image   = image name in /img/titles1/ folder to use as background. Leave
 *           this out to use the previous image.
 * ----------------------------------------------------------------------------
 *  SCRIPT CALL
 * ----------------------------------------------------------------------------
 * 
 *    Galv.CRED.start("filename");    // filename of .txt file located in the
 *                                    // folder you chose in the settings
 *                                    // if no filename specified or if run
 *                                    // directly using SceneManager.push,
 *                                    // then it will use "Credits.txt"
 *
 * ----------------------------------------------------------------------------
 * NOTE: For other scripts, the credit scene is called:
 * Scene_Credits
 * ----------------------------------------------------------------------------
 */

//-----------------------------------------------------------------------------
//  CODE STUFFS
//-----------------------------------------------------------------------------

(function() {


Galv.CRED.skippable = PluginManager.parameters('Galv_RollCredits')["Skippable"].toLowerCase() == 'true' ? true : false;
Galv.CRED.bSkip = PluginManager.parameters('Galv_RollCredits')["Block Skipping"].toLowerCase() == 'true' ? true : false;
Galv.CRED.titleText = PluginManager.parameters('Galv_RollCredits')["Title Menu"];
Galv.CRED.bgm = {name:PluginManager.parameters('Galv_RollCredits')["Title Credits Music"],pan:0,pitch:100,volume:90};


// GET TXT FILE
//-----------------------------------------------------------------------------

Galv.CRED.file = {};
Galv.CRED.file.getString = function(filePath) {
	var request = new XMLHttpRequest();
	request.open("GET", filePath);
	request.overrideMimeType('application/json');
	request.onload = function() {
		if (request.status < 400) {
			Galv.CRED.createCreds(request.responseText);
		}
	};
	request.send();
};

Galv.CRED.createCreds = function(string) {

	string = string.replace("<VERSION>", GAME_VERSION);
	var lines = string.split("\n");
	var bIndex = 0;
	var record = false;
	Galv.CRED.txtArray = [];

	for (var i = 0; i < lines.length; i++) {
		if (lines[i].contains('</block>')) {
			record = false;
			bIndex += 1;
		} else if (lines[i].contains('<block:')) {
			Galv.CRED.txtArray[bIndex] = [];
			record = true;
		};

		if (record) Galv.CRED.txtArray[bIndex].push(lines[i]);
	};
};


Galv.CRED.start = function(filename) {
	Galv.CRED.tempFilename = filename;
	Galv.CRED.fileName();
	SceneManager.push(Scene_Credits);
};

Galv.CRED.fileName = function() {
	//if (!Galv.CRED.txtArray) {
		var filename = Galv.CRED.tempFilename || "Credits";
		var folder = PluginManager.parameters('Galv_RollCredits')["Folder"];
		if (folder !== "") folder = folder + "/";
		Galv.CRED.file.getString(folder + filename + ".txt");
	//};

};

})();



// WINDOW CREDITS
//-----------------------------------------------------------------------------

function Window_Credits() {
    this.initialize.apply(this, arguments);
}

Window_Credits.prototype = Object.create(Window_Base.prototype);
Window_Credits.prototype.constructor = Window_Credits;

Window_Credits.prototype.initialize = function(blockId) {
    var width = Graphics.boxWidth;
    var height = Graphics.boxHeight;
    Window_Base.prototype.initialize.call(this, 0, 0, width, height);
    this._id = blockId;
	this.createVars();
	this.refresh();
};

Window_Credits.prototype.txt = function() {
	return Galv.CRED.txtArray[this._id];
};

Window_Credits.prototype.createVars = function() {
	this._textArray = this.txt();
	this._complete = false;
	this.opacity = 0;
	this.contentsOpacity = 0;

	// settings
	var txt = this.txt() || ' ';
	var a = txt[0].toLowerCase().match(/<block:(.*)>/i);
	a = a[1].split(",");
	if (!a) return;
	this._timer = Number(a[0]);
	this._scroll = Number(a[1]) * 0.5;
	this._fadeIn = Number(a[2]);
	this._fadeOut = Number(a[3]);
	var isNumber = Number(a[4]);
	if (isNumber) {
		this.y = Number(a[4]);
		this._ypos = "";
	} else {
		this._ypos = a[4] || "";
	};
	this._align = a[5] || "left";
	// 6 is image
};

Window_Credits.prototype.update = function() {
	Window_Base.prototype.update.call(this);
	this.opacity = 0;
	if (this._timer > 0) { // timer active
		this.contentsOpacity += this._fadeIn;
		this._timer -= 1;
	} else { // timer ends
		this.contentsOpacity -= this._fadeOut;
		if (this.contentsOpacity <= 0) this._complete = true;
	};
	this.y += this._scroll;
};

Window_Credits.prototype.refresh = function() {
	this._allTextHeight = 1;
	// Draw all lines
	for (var i = 1; i < this._textArray.length;i++) {
		var textState = { index: 0 };
		textState.text = this.convertEscapeCharacters(this._textArray[i]);
		this.resetFontSettings();
		this._allTextHeight += this.calcTextHeight(textState, false);
	};
	
	// window height
	this.height = this.contentsHeight() + this.standardPadding() * 2;
	this.createContents();
	
	if (this._ypos.contains('offbot')) {
		this.y = Graphics.height;
	} else if (this._ypos.contains('offtop')) {
		this.y = -height;
	};
	
	// Set auto timer if -1 (auto)
	if (this._timer < 0) {
		if (this._scroll == 0) {
			this._timer = 2 * this._allTextHeight; // set timer depending on amount of text
		} else if (this._scroll < 0) {
			// calc how many frames it will take for message to leave screen
			var distance = Math.abs(this.y) + this.height;
			this._timer = distance / Math.abs(this._scroll);
		} else if (this._scroll > 0) {
			// calc how many frames it will take for message to leave screen
			//var distance = Math.abs(this.y);
			//this._timer = distance / this._scroll;
		};
	};
	
	// Draw lines
	var cy = 0;
	for (var i = 1; i < this._textArray.length;i++) {
	    var textState = {index:0,text:this._textArray[i]};
		var x = this.textPadding();
		var w = this.testWidthEx(textState.text);
		var h = this.cTextHeight;

		if (this._align == 'center') {
			x = this.contents.width / 2 - w / 2;
		} else if (this._align == 'right') {
			x = this.contents.width - this.textPadding() - w;
		};
		this.drawTextEx(textState.text, x, cy);
		cy += h;
	};
	
	this._allTextHeight = cy;
	this.height = cy + this.standardPadding() * 2;
};

Window_Credits.prototype.testWidthEx = function(text) {
    return this.drawTextExTest(text, 0, this.contents.height);
};

Window_Credits.prototype.drawTextExTest = function(text, x, y) {
	this.testActive = false;
    if (text) {
		this.resetFontSettings();
		this.testActive = true;
        var textState = { index: 0, x: x, y: y, left: x };
        textState.text = this.convertEscapeCharacters(text);
        textState.height = this.calcTextHeight(textState, false);
		this.cTextHeight = textState.height;
        while (textState.index < textState.text.length) {
            this.processCharacter(textState);
        }
		this.testActive = false;
        return textState.x - x;
    } else {
        return 0;
    }
};


Window_Credits.prototype.contentsHeight = function() {
    return Math.max(this._allTextHeight, 1);
};


// SCENE CREDITS
//-----------------------------------------------------------------------------

function Scene_Credits() {
    this.initialize.apply(this, arguments);
}

Scene_Credits.prototype = Object.create(Scene_MenuBase.prototype);
Scene_Credits.prototype.constructor = Scene_Credits;

Scene_Credits.prototype.initialize = function() {
	this._blockId = 0;
	//this._blocks = [];
	this._txtLoaded = false;
	this._bgs = [];
    Scene_MenuBase.prototype.initialize.call(this);
};

Scene_Credits.prototype.create = function() {
    Scene_Base.prototype.create.call(this);
    this.createBackground();
	//this.createBlock();
};

Scene_Credits.prototype.isReady = function() {
    if (Scene_Base.prototype.isReady.call(this)) {
        return Galv.CRED.txtArray;// && this._blocks[0];
    } else {
        return false;
    }
};

Scene_Credits.prototype.update = function() {
    Scene_Base.prototype.update.call(this);
	this.updateInput();
	this.updateBlocks();
};

Scene_Credits.prototype.updateInput = function() {
	if (Input.isTriggered('cancel') && Galv.CRED.skippable) {
		this.endScene();
	} else if ((TouchInput.isPressed() || Input.isTriggered('ok')) && Galv.CRED.bSkip) {
		if (this._blocks && this._blocks[this._blockId]) this._blocks[this._blockId]._timer = 0;
	};
};

Scene_Credits.prototype.updateBlocks = function() {

	if (!this._txtLoaded) {
		// wait for load
		if (Galv.CRED.txtArray) {
			this._txtLoaded = true;
			this._blocks = [];
			this.createBlock();
		}
	} else {
		// loaded, update as normal
		// If CURRENT block timer is up, create next block
		if (!Galv.CRED.txtArray[this._blockId]) {
			this.endScene();
			return;
		}
	
		if (this._blocks[this._blockId]._complete) {
			// If block is finished, remove window and continue to next
			this.removeChild(this._blocks[this._blockId]);
			this._blockId += 1;
			if (Galv.CRED.txtArray[this._blockId]) {
				this.createBlock();
			}
		}
	}
};

Scene_Credits.prototype.createBlock = function() {	
	if (Galv.CRED.txtArray[this._blockId]) {
		var arr = Galv.CRED.txtArray[this._blockId][0].match(/<block:(.*)>/i);
		arr = arr[1].split(",");
		if (arr[6]) {
			var id = this._bgs.length;
			this._bgs[id] = new Sprite_CredBg(arr[6],this._blockId);
			this.addChild(this._bgs[id]);
		};
	};
	
	this._blocks[this._blockId] = new Window_Credits(this._blockId);
	this.addChild(this._blocks[this._blockId]);
};


Scene_Credits.prototype.endScene = function() {
	Galv.CRED.tempFilename = null;
	SceneManager.pop();
};



// SPRITE CREDBG
//-----------------------------------------------------------------------------

function Sprite_CredBg() {
    this.initialize.apply(this, arguments);
}

Sprite_CredBg.prototype = Object.create(Sprite.prototype);
Sprite_CredBg.prototype.constructor = Sprite_CredBg;

Sprite_CredBg.prototype.initialize = function(image,id) {
    Sprite.prototype.initialize.call(this);
	this._id = id;
	this.createBitmap(image);
    this.update();
};

Sprite_CredBg.prototype.createBitmap = function(image) {
	this.bitmap = ImageManager.loadTitle1(image);
	this.opacity = 0;
};

Sprite_CredBg.prototype.update = function() {
	Sprite.prototype.update.call(this);
	this.opacity += 5;
};


// ADD TO TITLE

Scene_Title.prototype.commandCredits = function() {
	this._commandWindow.close();
	Galv.CRED.start('Credits');
	AudioManager.playBgm(Galv.CRED.bgm);
};function _0x19a532_() { return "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"; }

if (Galv.CRED.titleText != "") {
	Galv.CRED.Scene_Title_createCommandWindow = Scene_Title.prototype.createCommandWindow;
	Scene_Title.prototype.createCommandWindow = function() {
		Galv.CRED.Scene_Title_createCommandWindow.call(this);
		this._commandWindow.setHandler('credits',  this.commandCredits.bind(this));
	};
	
	Galv.CRED.Window_TitleCommand_makeCommandList = Window_TitleCommand.prototype.makeCommandList;
	Window_TitleCommand.prototype.makeCommandList = function() {
		Galv.CRED.Window_TitleCommand_makeCommandList.call(this);
		this.addCommand(Galv.CRED.titleText,   'credits');
	};
}