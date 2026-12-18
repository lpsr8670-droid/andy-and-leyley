(function() {
    // lang_patch.js - Runtime localization patch for The Coffin of Andy and Leyley

    var LANG_DATA = null;

    function log(msg) {
        try { console.log('[LangPatch] ' + msg); } catch(e) {}
    }

    function initLang() {
        return fetch('data/9c7050ae76645487')
            .then(function(r) { return r.text(); })
            .then(function(text) {
                if (text.startsWith('LANGDATA')) {
                    text = text.slice(8);
                }
                var data = JSON.parse(text);
                window.LANG_DATA = {
                    labelLUT: data.labelLUT || {},
                    linesLUT: data.linesLUT || {},
                    sysLabel: data.sysLabel || {},
                    sysMenus: data.sysMenus || {}
                };
                log('LANG_DATA loaded: ' + Object.keys(window.LANG_DATA.labelLUT).length + ' labels, ' + Object.keys(window.LANG_DATA.linesLUT).length + ' lines');
                return window.LANG_DATA;
            });
    }

    window.Lang = window.Lang || {};
    
    // Lang.label - replaces <(label)[id]> with labelLUT value
    window.Lang.label = function(text, wrap) {
        if (!text || typeof text !== 'string') return text;
        if (!window.LANG_DATA || !window.LANG_DATA.labelLUT) return text;
        var result = text.replace(/<\(label\)\[([^\]]+)\]>/g, function(match, id) {
            var val = window.LANG_DATA && window.LANG_DATA.labelLUT ? window.LANG_DATA.labelLUT[id] : undefined;
            if (val !== undefined) {
                return arguments[1] ? '<' + val + '>' : val;
            }
            return match;
        });
        return result;
    };

    // Lang.lines - replaces (lines)[id] with linesLUT array
    window.Lang.lines = function(text) {
        if (!text || typeof text !== 'string') return {text: text, lines: []};
        if (!window.LANG_DATA || !window.LANG_DATA.linesLUT) return {text: text, lines: []};
        var result = {text: text, lines: []};
        result.text = text.replace(/\(lines\)\[([^\]]+)\]/g, function(match, id) {
            var lines = window.LANG_DATA && window.LANG_DATA.linesLUT ? window.LANG_DATA.linesLUT[id] : undefined;
            if (Array.isArray(lines)) {
                result.lines = lines;
                return '';
            }
            return match;
        });
        return result;
    };

    // Lang.translate for UI strings
    window.Lang.translate = function(text) {
        if (!text || typeof text !== 'string') return text;
        if (!window.LANG_DATA) return text;
        var sysMenus = window.LANG_DATA.sysMenus || {};
        var sysLabel = window.LANG_DATA.sysLabel || {};
        if (sysMenus[text] !== undefined) return sysMenus[text];
        if (window.LANG_DATA.sysLabel && window.LANG_DATA.sysLabel[text] !== undefined) return window.LANG_DATA.sysLabel[text];
        return text;
    };

    // Initialize
    var initPromise = fetch('data/9c7050ae76645487')
        .then(function(r) { return r.text(); })
        .then(function(text) {
            if (text.startsWith('LANGDATA')) text = text.slice(8);
            var data = JSON.parse(text);
            window.LANG_DATA = {
                labelLUT: data.labelLUT || {},
                linesLUT: data.linesLUT || {},
                sysLabel: data.sysLabel || {},
                sysMenus: data.sysMenus || {}
            };
            console.log('[LangPatch] LANG_DATA loaded:', Object.keys(window.LANG_DATA.labelLUT).length, 'labels,', Object.keys(window.LANG_DATA.linesLUT).length, 'lines');
            return window.LANG_DATA;
        });
    window.LANG_READY = initPromise;

    // Store originals
    var origCommand101 = Game_Interpreter.prototype.command101;
    var origSetupChoices = Game_Interpreter.prototype.setupChoices;
    var origWHSetItem = Window_Help.prototype.setItem;
    var origDrawItem = Window_Command.prototype.drawItem;

    // Patch Game_Interpreter.prototype.command101
    Game_Interpreter.prototype.command101 = function() {
        while (this.nextEventCode() === 401) {
            this._index++;
            var params = this.currentCommand().parameters;
            var text = params[0];
            var linesObj = window.Lang.lines(window.Lang.label(text));
            $gameMessage.add(linesObj.text);
            if (linesObj.lines && linesObj.lines.length) {
                for (var i = 0; i < linesObj.lines.length; i++) {
                    if (i < $gameMessage.maxLines()) {
                        $gameMessage.add(linesObj.lines[i]);
                    } else {
                        $gameMessage.extraLines.push(linesObj.lines[i]);
                    }
                }
                this._index++;
            }
        }
        return true;
    };

    // Patch Game_Interpreter.prototype.setupChoices
    var origSetupChoices = Game_Interpreter.prototype.setupChoices;
    Game_Interpreter.prototype.setupChoices = function(params) {
        var choices = params[0].map(function(c) { return window.Lang.label(c); });
        var params2 = [choices].concat(params.slice(1));
        return origSetupChoices.call(this, params2);
    };

    // Patch Window_Help.prototype.setItem
    var origWHSetItem = Window_Help.prototype.setItem;
    Window_Help.prototype.setItem = function(item) {
        if (item && item.description) {
            var linesObj = window.Lang.lines(item.description);
            if (item.name) item.name = window.Lang.label(item.name);
            if (linesObj.lines && linesObj.lines.length > 0) {
                this.setText(linesObj.lines.join('\n'));
            } else {
                Window_Help.prototype.setItem.call(this, item);
            }
        } else {
            Window_Help.prototype.setItem.call(this, item);
        }
    };

    // Patch Window_Command.prototype.drawItem
    var origDrawItem = Window_Command.prototype.drawItem;
    Window_Command.prototype.drawItem = function(index) {
        var rect = this.itemRectForText(index);
        var name = this.commandName(index);
        var translated = window.Lang.translate(name);
        this.resetTextColor();
        this.changePaintOpacity(this.isCommandEnabled(index));
        this.drawText(translated, this.itemRectForText(index).x, rect.y, rect.width, 'left');
    };

    // Patch Window_Help.prototype.setItem
    var origWHSetItem = Window_Help.prototype.setItem;
    Window_Help.prototype.setItem = function(item) {
        if (item && item.description) {
            var linesObj = window.Lang.lines(item.description);
            if (linesObj.lines && linesObj.lines.length > 0) {
                this.setText(linesObj.lines.join('\n'));
            } else {
                Window_Help.prototype.setItem.call(this, item);
            }
        } else {
            Window_Help.prototype.setItem.call(this, item);
        }
    };

    // Initialize
    var initPromise = fetch('data/9c7050ae76645487')
        .then(function(r) { return r.text(); })
        .then(function(text) {
            if (text.startsWith('LANGDATA')) text = text.slice(8);
            var data = JSON.parse(text);
            window.LANG_DATA = {
                labelLUT: data.labelLUT || {},
                linesLUT: data.linesLUT || {},
                sysLabel: data.sysLabel || {},
                sysMenus: data.sysMenus || {}
            };
            console.log('[LangPatch] LANG_DATA loaded:', Object.keys(window.LANG_DATA.labelLUT).length, 'labels,', Object.keys(window.LANG_DATA.linesLUT).length, 'lines');
            return window.LANG_DATA;
        });
    window.LANG_READY = initPromise;

    console.log('[LangPatch] Patch loaded');
})();