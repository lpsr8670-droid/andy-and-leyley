//=============================================================================
// main.js
//=============================================================================

const GAME_VERSION = "3.0.13";

// Desktop autosave plugin is absent in the web build; event scripts call DataManager.autoSave().
if (typeof DataManager.autoSave !== 'function') {
    DataManager.autoSave = function() { return false; };
}

PluginManager.setup($plugins);

window.onload = function() {
    SceneManager.run(Scene_Boot);
};