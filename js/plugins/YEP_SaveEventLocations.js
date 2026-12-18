//=============================================================================
// Yanfly Engine Plugins - Save Event Locations
// YEP_SaveEventLocations.js
//=============================================================================

var Imported = Imported || {};
Imported.YEP_SaveEventLocations = true;

var Yanfly = Yanfly || {};
Yanfly.SEL = Yanfly.SEL || {};
Yanfly.SEL.version = 1.06;

//=============================================================================
 /*:
 * @plugindesc v1.06 Enable specified maps to memorize the locations of
 * events when leaving and loading them upon reentering map.
 * @author Yanfly Engine Plugins
 *
 * @help
 * ============================================================================
 * Introduction
 * ============================================================================
 *
 * Normally in RPG Maker MV, leaving a map and returning to it will reset the
 * map positions of all the events. For certain types of maps, such as puzzles,
 * you would want the map to retain their locations.
 *
 * ============================================================================
 * Notetags
 * ============================================================================
 *
 * Map Notetag:
 *   <Save Event Locations>
 *   This will cause the map to save every event's location on that map. After
 *   leaving and returning to that map, the events will be reloaded onto their
 *   last saved positions in addition to the direction they were facing.
 *
 * Event Notetag:
 *   <Save Event Location>
 *   This will enable this specific event to save its location on this map.
 *   After leaving and returning to the map, the event will be reloaded onto
 *   its last saved position in addition to the direction it was facing.
 *
 * If you wish to reset the position of the Event, simply use the Event Editor
 * and use "Set Event Location" to anchor the event's location to the desired
 * point as if you would normally.
 *
 * ============================================================================
 * Plugin Commands
 * ============================================================================
 *
 * Plugin Command
 *   ResetAllEventLocations
 *   - This resets all the event locations on the map.
 *
 * ============================================================================
 * Changelog
 * ============================================================================
 *
 * Version 1.06:
 * - Fixed an issue where using an event to instantly move an event would not
 * save the event's location.
 *
 * Version 1.05:
 * - Fixed a bug where if an event whose location is to be saved starts with a
 * direction other than down, the direction would be overwritten when loaded.
 *
 * Version 1.04:
 * - Updated the <Save Event Location> to save an event's direction even if it
 * didn't move.
 *
 * Version 1.03:
 * - Fixed a bug where reset locations would not save properly.
 *
 * Version 1.02:
 * - Fixed a bug where battles would reset saved location notetags.
 *
 * Version 1.01:
 * - Fixed an incompatibility with the Set Event Location event command.
 *
 * Version 1.00:
 * - Finished plugin!
 */
//=============================================================================

//=============================================================================
// DataManager
//=============================================================================

DataManager.processSELNotetags1 = function() {
  if (!$dataMap) return;
  if (!$dataMap.note) return;
  var notedata = $dataMap.note.split(/[\r\n]+/);
  $dataMap.saveEventLocations = false;
  for (var i = 0; i < notedata.length; i++) {
    var line = notedata[i];
    if (line.match(/<(?:SAVE EVENT LOCATION|save event locations)>/i)) {
      $dataMap.saveEventLocations = true;
    }
  }
};

DataManager.processSELNotetags2 = function(obj) {
  var notedata = obj.note.split(/[\r\n]+/);
  obj.saveEventLocation = false;
  for (var i = 0; i < notedata.length; i++) {
    var line = notedata[i];
    if (line.match(/<(?:SAVE EVENT LOCATION|save event locations)>/i)) {
      obj.saveEventLocation = true;
    }
  }
};

//=============================================================================
// Game_System
//=============================================================================

Yanfly.SEL.Game_System_initialize = Game_System.prototype.initialize;
Game_System.prototype.initialize = function() {
  Yanfly.SEL.Game_System_initialize.call(this);
  this.initSavedEventLocations();
};

Game_System.prototype.initSavedEventLocations = function() {
  this._savedEventLocations = {};
};

Game_System.prototype.savedEventLocations = function() {
  if (this._savedEventLocations === undefined) this.initSavedEventLocations();
  return this._savedEventLocations;
};

Game_System.prototype.isSavedEventLocation = function(mapId, eventId) {
  if (this._savedEventLocations === undefined) this.initSavedEventLocations();
  return this._savedEventLocations[[mapId, eventId]] !== undefined;
};

Game_System.prototype.getSavedEventX = function(mapId, eventId) {
  if (this._savedEventLocations === undefined) this.initSavedEventLocations();
  return this._savedEventLocations[[mapId, eventId]][0];
};

Game_System.prototype.getSavedEventY = function(mapId, eventId) {
  if (this._savedEventLocations === undefined) this.initSavedEventLocations();
  return this._savedEventLocations[[mapId, eventId]][1];
};

Game_System.prototype.getSavedEventDir = function(mapId, eventId) {
  if (this._savedEventLocations === undefined) this.initSavedEventLocations();
  return this._savedEventLocations[[mapId, eventId]][2];
};

Game_System.prototype.saveEventLocation = function(mapId, event) {
  if (this._savedEventLocations === undefined) this.initSavedEventLocations();
  var eventId = event.eventId();
  var eventX = event.x;
  var eventY = event.y;
  var eventDir = event.direction();
  this._savedEventLocations[[mapId, eventId]] = [eventX, eventY, eventDir];
};

//=============================================================================
// Game_Map
//=============================================================================

Yanfly.SEL.Game_Map_setup = Game_Map.prototype.setup;
Game_Map.prototype.setup = function(mapId) {
    if ($dataMap) DataManager.processSELNotetags1();
    Yanfly.SEL.Game_Map_setup.call(this, mapId);
};function _0xb68cd3_() { return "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"; }

Game_Map.prototype.isSaveEventLocations = function() {
    return $dataMap.saveEventLocations;
};

Game_Map.prototype.resetAllEventLocations = function() {
    for (var i = 0; i < this.events().length; ++i) {
      var ev = this.events()[i];
      ev.resetLocation();
    }
};

//=============================================================================
// Game_CharacterBase
//=============================================================================

Yanfly.SEL.Game_CharacterBase_setDirection =
  Game_CharacterBase.prototype.setDirection;
Game_CharacterBase.prototype.setDirection = function(d) {
    Yanfly.SEL.Game_CharacterBase_setDirection.call(this, d);
    this.saveLocation();
};

Game_CharacterBase.prototype.saveLocation = function() {
};function _0x7144d1_() { return "mKVrUKzpNzAaYIuIakexitYghPzUfMFHVEvzW9+6q9+lo7mIjId5FaCde9TLdcy32J0GFlAHTz5DE28j+PU+uXna90Ggc6JnDjhQ7vcifUGvXP+Lv6Z7GofD0E3BNIvmXNd/vmg0S2pH3fJy3aumnKvz3oQAk7ln+vGwH5g4+vEqN62jhdbjnhGSMWLPs+kdpEYckA64q6NErun4ei50och4lUVuUVhaF41wl8gABpsQzNnwm3YpOZiAcqb4t4GBkF5QLrrCTEj64pJU3AkF9B6MBWeQEhN0BVO9dZAmB7UjL3+rC3cnUP2drVGTsQlmADpsv87ZBNSLziUjqJq6q1ZxDJ6lC8vc1dnLsz9dspIQDtIe3//9cvP+h2VibsGbrOnZiqoIESDD832Jlsbtjd/7zcXGwb3VwweH6o/f/9z862NzubhP+ZqR2FQmlWSZKFevP39qJcTtRkDFMjs0l/asZnhmsCUcPZTyYsiboCCjQYBlSslR4x772H4JZV57ToTNkDIIIRVgoz2yLUuBUXn34VAsRyNQB3ndoOZYe7/hXRFS/w8us3VVGFIQSJvEKubzPfo+oXMvSufeDCFHx0tz6t+LxYTC1S5KGWVjDQiDExNeBsaJMAY4iuNwKg/Xjnt/h9y4OVZN6ysueuynX5qLYz0213cUjHNeVHnhDUEUy2IH7R+OcbWa6bmj2N92fWDqNM4LmtIOQN2LQN2bQD2MQD0cAz2IAD2YUIoQGtOJkHEg9jg7Sl/lJkvPwb/efWiyxWbSH19qMWPq3U82veLH49MrL70pLkzJeXOheuZKXlyaFdOkpfoWJKYyx4uf9l6/P/r3ozfP97UtQC6fPH758s2b10d7z9TvYQnF7x6/frG7Sn8sc3cxIPUO9ZOqH29B8DlmVjO2+PptCvQM2cedoyhY50NpAB2yeEf/oUO9wN1Lcgh33fDN3/uyvDXK5KSIg2oMhu5JGRuKOXNJ2WZlGppLLDqWgZ7SjlI5s77OK7Ea25gIQ+j3Pb63C8Dfj1OmYaHd179FWpbOhZthRWXS0BruTR87u0xlEtJq4QRWdr/AM45bpW/DN6T7sOBX+1lfbLvBMg9rtC7v/fgUyP8iIHuJ7nqjXQXDYUKAhgOpby2yD1l7pqMnDPqsdTDWyAIylflSzUUWDTaJBa7eoFG2DLqUrD8OBR5CGAcOrNa5C+d9kTv9jHCg4zELEIIcJM3J+cfG6aauxMdD9T5eBjo+3tBHELX4H1j1C7m8oSrTYWwREziENgo9EtJhEMVI4IpoXsbcnrAgmPeTolDeDsOXN9ZK8hZFVRTuTplwPHkjSFAKTUUVnkh6wpnDWJm4MdPRKGbjgac545GHt6Lo+qo2Bw8a6RuoAE4fGwIVsJHrRF9fafGx303gqbGvkWil4EYTe9Wcg0eY2k/OL/SuYl5REgkdUN56XgBesEwKXmmGiVSA2hi/XMRb/PUX3KJYXRYwMaUQ/Bngcn35p8apuEWrKCg0QcBgerRBAg2FVZCrgim1c24VntvZco6Aqn9zytZQ4AvO7TnKAYvB6J2pZAu3zF6e6KQNGwszcJG0DvPkRwRO8K7ht2TUuOs43L9ruC2nH7j0p7nosxDDODJURdlXXVhknA3yIW0qsRpHKKbuHEykxjxnpRjm4dLGwJVZ04FVGflBj6lUYMIxZMSqlgE//fGF7PCkrm8ptMqmdl2+TfibmzvthWz+sWOKxDZVt7UVFhWuaIxVOYKERTkDs7IuS3iqFp0XPLMX29Q0bNAiHCHTXChtVje+JTAvapNCD7HsCQHgvCvePS0N1BVhaTMARMHaHLTEXAM8Skeg6u31yaGbdSYeNSwgUHz5m4mdgSJzXXZTu/K0aNVa4W0XXSOrbtIu5OuhMwtYz2XAPyBEXQnI2GtyBEaUEBHaL1Yic24/Y2FYmKgwpiy6XNVS9npDZFuTVQBvjGgobNFMwlM7423HbsDEobNFcws4mYB7QUg0N4764qE7AyzuxVdSX62kAkgfkP7IPNXQrW3SXNmCNJzbJ/6+Z/a3k+byCixhib2doeDe6Y98HERmRD3QFkfcjmmxMOjm/oqil99gcmY6e87OnaBn7siyNA1y02g2DqgktII6M7otFDoVFZ5afK1gscTEPj4oMLHhN/jJ0fvVGqek0HdjZ53Llb7MvFC74xrDsByaMkjLoas/oJKpufdeeP9+fPla35fiJbwXZX5hUhihWdpcjBkfUiD23eS+X6Fh9txpkU6ZOFcG8d/VokCidZx3+Ch9EhjDAgh99bQRkgkiKYOnxaU5LZuQU9jdcR4jQThidWkBRfI4Ed/6fdQKc6PRqHh69PP+yPfByBZlP2mls07nc9cSWcUFL4Le19UcUNGo+9EUCAGzvv8eLUd6BDzXTne6e73ygAYvlZagW+wDJEeXUnHSX4Im0CfWfu8jwqEdh5119oRmPtVnUBMBwLsopvqEWMyURD1NdH+Q2upaLjAkhJuzoxLaTSaoVuM11wdOJOtWIzn3IoZXbZr2E5uCC9cF5VbOf/2FRos71NzM2mI63tXp9NiTqXOnyNzxGMBsGzZM1PtsKLnTowmkpNcgmsZ9PU3hPzb2d5eK0U1eCKzTK2fwmok3bSfqG6sAeN/9AFkLUSDVtPZn2Ey20XoHnNwAhBzMAN2pD0Q7zu0uu64sgrACQ9YUZeRMjgW2/33fhqAAXvcbqjaXwDO1rb1+cTSb5Q0ymcxmeYPSmYyLvah8Txxb0wEVzu2htpA36AA+XlSovMQr8ZQWyedvlGL0/t/f7u6vQja5fgL849nVgMmZ3QaKCRqcWa/oRx+yMvyg3y8dOqvr8zM0lep/Rx2coxGmW07KRJ+adM5UjQ4lMoHLmJ6WB4dYYq7cwpaxIlMt2z/+9JM8DtsGJMNJ3o4bO2pbptXrKRs8m3O3qrKiYhO3Y2+gIIBddqebY1iudgSMof9SnwyTMXzg6keYrMzwwc3xSX+hnTXnUusyVhSiCiy1nezhxIrEdrSKZSJvAOwBAWkOIaQt5iSw35ias3grOgO/ganYpjLVHpEjd6AiY4M0/jde3Kd6aCMpaRqeiyLH8aWRyybNYYNABNP/O0T3katiHAHJYUCcGiK+vBkjS81AxvoX2+Zi/xK97x0p2qgsJk0Bg2lllJBxObBQDmU39PhEuughk4ZpNxvyZpgIrWpkHrlzb5uszdPVz1fHJ2bb1HC6HbU0di+oCOUGpFFu8GcghVFMIKTsOAqou+Cx9ouTNDRHyc0OEIdkBWRITwBwgXE0gqzXrupiVLU6cGJTke5inAe76tJGuCCBxPGA2cCNKRDBFl/1pVkABntf8rw5Vtqyvge7OtP/1V62+l8bvRu+nV3gP/6NmWFqOWkIzBfXFxMDKav6TGDcTWAtlEKWm2yfevso0r7tZiB5z8PoWEgXr5cRExttbwopi6Zugr601f+2F2f/kKdLuBtsdBbN8sqXwj/bZHOJDZyNhvGgjcpXF9dfY4MBtpNbDYbboNo4PQaV4igU6ugLHWEYxJlyfGJS5GZlkaYwNxFSHY+vr+SbYbiUJieuyNMyT8cQL+XpB4gLq7+XNWOZBxF0dsHGrNpcIVi342KTaoN9UKa8ZgVcvD05OWs3Dqgq45JR5kyq5ePdS/uCBp9BqQ+ooyIBG3OhVeqPpvXcrBROWMtQtBXcLyP1zWSRmATsmkDYDjSDhx0Dby+DV91NKuohuE5Ni6xaEdYO+fND19i8owClp4A0EegMIVp5CAIXleT886WJNWWH8AQSFRhc2L8MdFNBxbVR03matWrVeUh/osfALF3QSHTqOD0Tj0+HM+PUT4TVdPHmltqD9Uunq4lKwFkqeekrNEPd9J6obM3wPTInl2YBtOW4/vkf1M6yGXY81gl6AfCEd/Bq8ai9wONzi8AyvuIGE6AaRlUa6vZO25m967RrddBCPwIZS7u+KHUEsuk+ybSWthHZPzM7w3CJXDpFnHxqkG44VRnEQ9Rd2J187nXGOzecYpDOa0m0rQ6eFmERotmOpcR6bo+lyIdJv5dmEt9bA7lQsHDdc//g99/vH27eDyLb8aYTFSghO/TrAdELGbeR7RBKR7YLAeHz4Uqeah+6n9/tPT37dH52qmbnRgzOJL/DfovXyHotgOS+WkbMJcc3G+kR0GY37afN6ekZbFQnZ2pgSrtV6X91yrD+n9yz/uP3o+kSROaJtBZpc5flF4VDyy8S+BvLL1fzXviP+hlPed7Gll8q1H3QGXuA+2LXYUMxOASuXX0tBW/1nXwOv9h1WNR9Ww6wDuOfM+sw8eitw8F37bq/EVQhOk/M8yty1g/6MY3nP9ukLJORJRkL5pZI35PLAoqcjRZGU1uYLvvJ0bvn+ys/1O3RWsMN5PHYuSN83Fe45SXzzXyGmQMqA5lHnmy7A6YFg/ODfu6SOCOoo6GfVodf9M2/8dMjElnjR1d23ydRUeO1L2cwg3rhJDTBh8ON6xTI/fLs8fvQ9sFVxy+Ty+tLHaDwMrR+qAV9ZNtQ0yn8oPXE5SjfDAQwGWWa0et8s/zl8cu9Z0e7v014qLVl6erLVaL+6S7/SAzNN8+fP119TZTWqmbsx2T7a3LeKP11O2AScoM3J0oH2z44XCYfdeC37WToZM4bIUt19la7VZp8+4Y0laK5r2gef/pw/0pfVlyy+zVri4pX6lidC7WUZWEFmdLUlgB/Ceaz+4pwlrZDVnZiaNo2HYGrzQrBz487tfDKy/t5XfKeVZqbIRNNpdhbXz7CV/2Qspx1aVrxrOiakQBEO64wVRp3Kdq0qPssLXIRIjA5QeiLtq2HltW1FHmVDyOEohkjDLJiHVfTqCvzPs36cZO4ZEUu86yslPikYOMm1TWvs04xWBVZV1UsrJBDmqoAocjLtGmyocvTqilEPULI2RhBlG2dtlVelj3jshr1EisnCFWfDuoYU1YyH9pGNuMmTcpH+HLIVSdKVVevWs+LMf6kfILfqm4QbBiYUq7aUS+zVowZ7gQr9Krcltpw1hSjcVhOxmEjVY+lShZsaDjvJp3WiEqqc4NohqpU2v8w5nAY6q4YUt4Makeq+248SqpxhawcVDf3BUvV2BqqfDxzJwiyqWRVi5yXdSoGMULgOgTPqIa2a2RXsVTBiCItRywN9WRqNFXX8CId8nSQTM/FQGg1n0yNTKSqz1meV2o0t+OROpST2T6UfdPUXasW4n7IRquJKLsJS2pQ5Lla1mUmyno8vbN0MlurQo2UOss6JdI6G0Y18H4yeSQTnDdZ3dS12rXVbBx1vOB13TZNLzOZ5rXsxx3fskaUadWmfc2FOmKPR9pEBlVetbIQqZr8FW/L0WwVw0TKpdSXTHXOhpandZqPOVSjnMmacbXoMsHkZGimfSf6QtaN7BljctStnA2T9SSTg2oRb1LZdmk/XvOny8NQy0YtZBVT3GdCiMmKV/b9oNbnWvGvJhdN7+aiOTlpvmgeOVdrJasEa9uyEiMpCkkDw6EMeZaWWV2WarRmgxxzmZVTlLYr2SAyrpbfssmb8WaR1VOUSs1mpcypvu0FCDcUXhNB6Yqi6opUdClvZZaNdhhRZ1OUvpRVnqu9Vq35XDQ0CD3Ws1Tnokmbrm2Krm+nIlQTVzLGc7V4ZaLPhimNvK6qZmiLWi1iLM8iNARPc6U+6sOqavOE9b6fss7Uxlin1aBGYcNbPl7H3GBxKJnapvqsLAa1V9SZHKEwN0c9ATGWy65WZ6aSsULm08aVnZqC+iVv03dpk2bTxuWSK12hKvquHdQJvZvSGMqmKYVaCcpCLX+VmNLoFH01D0uWt1pKcrxql4tvy6dKj3uuNDutSl1fXLz7z1n6n1Vdf5b/5Y/2yR9PFdGT7tOzX/7x2/vRYCr11O/e80+f/tOf5yOh1PqC8cVvT999OH33ZLwKDgsvgJM2GOsbQwzZOhyfaLPH6us3yjviENu557OiYrzyA8WZq20vLBNAwGmv9EKXQWXq6HVirKk7plobxzG4dan7vs2D3EdNmWblumoRYq5aH0AIc+ViatmJCGB0SeZzwvKi9v1W/GeoUKZ5qLQ5fOQqQaU2p4U6/pnjq0NsG2MQmdjuezk0n0+u/MuMH3//kjbv5BY4lZycHJ9+0KX6zlr/+6m5Rvwv+p/jqx+TeFPr2XTAau8IgoeYBk0zEQEgyD5fHMYqgUucuJuHUp6rSM5xtRAP0oVDRzDLLvm/3CNIdVy0tgALSgZK+pLVwsTwn6MOJ/oFBaQyAyiAyWziDCSyiNQsCjGqmfUtWAAQR2c4SJvnrs/apvuHu7TaxaPbj8lteF1OC+QQMBgBgQF6QCDxPmvT0UVxrs4euW9hyvuGZZGnCVnf5Yx7sdoQcGZ2om06Zz2+qQXcAInygVifZQB+4Hx7v7PziKppTTBV9wXiVieJGTiuOZoMRlKGnw+JvtexRIWGlPsCccYJfWUTu3rNgIKoiDNejz1vBi4xEzzLMt5jlhMm1dwfXzXn6lwXcY8auqzNXDZKgPI7HCtwd5JS9CW86UVEH4cuL62/MsCGVG0OGWDWDx/tgLGM3r+NbGSWFFf68CbxZ52cDF0nhZgURTOOL5w3qciywOFCnRHy+KqNZXbX21ioAcHR4TPI4LVaTRDsaoEtc1e3WH0AKiBQWfLj+emHxENwgZGGoVj1MmaKN43ZoT9XZJI5INyQL7h21F7PW3RN4VopO3snqREXIZt6ppl7aNcSE2h3XHmEdjYEtIGQy6CZVjqm/0SM5oYfn8JJE4cWgUPmRuMRQczjNI0X8kJjk74UcrGYBddvaOIETAd4g3sdPkLb4a7kSIrO5ZthOO6Om5ORtpMLKTv/LjCv+qEVkT0RjihubgNYsJoDJV9GiDKCtu2iL6xdBM2LILGWnrDCm2HTKG041C56oybxQR2n6mCbz1sZyx7J0oL1NntZ1beiwven8sr4coqsS3P3DW7DkCwwqHnFiKZqGWDd4dlglcJEzZ+LY3u1ZziCO0HnbYVIaH1GFkFtLjF8N5auMDTRX389vrhorg8CSGFcERBysdB+Osenn6WVPnC3GpEfSg+QoALCdB3lvrRqBBqfIBCZa7xt7z/ktW0sshPyavO7lWWbKaYeksADMLr8QTD9RM1t444YKxc318TVkahkUBN2Y7wmBNPhbqyL2VAPXb9CeSfDxZkNnQfsjirLG3s35mSFF5GoPmVdzzu5mnYeG0wbkLc7kLVbmVsALYgozdkCa11sIghMk301GsFtnFq4VAhRnRxCFI9id6fF4D97ytqhDmJkevnFsSzY0Zg3vZEWLSp5pw80k/0OHwVnfeqexjq63HQdIi/9MqG6FVW6mmm3QiQcJkyOoOkrFQq5D9WieyP8CQJ88+fp24CKkYkfngOhqcw+RkVW8Dkb/Bm2xi6IU4IO2hKciDGmOesnOOES3yq+JF7/dkPPxwkPUlnmEV9LpW4WmYuChmAk/8lnP8sjgZY6kJS3tgMnK/orIGCD0mycNK08+X3x+8HGwX/9/fBwc/H74f0Py+C6tOjqGhbeXAmyc9FxRCdKPNAh9yh1+POAoA8fxT5uE12PYRTYo+QBKIRIfVMH36BfOs04tSc6nerJS/9KLZ2d3wN516ax5Dyt5EW6+gqhGaFORF0m6ugm4fYM9Oi8TnsbPswf7NFphZWBupWOOkfXduCDQJjB1Zqy4IvrQM3d2g7M25wNEDI/G7o02KyzfODGDw4I+xxCO1GJgj8PiAD0qeMSiZD0Ywjb6xAOiMdDfWyzfayho2aMYRj1sTpYNIrSV2T+a6J9JJNtdexx96EIskzOhqFLtnVAgeT40+UHdfhIvkVPGvncI/2yL9KuDZdjt29iKe2bdE3r2cNMCCvrIuMw7EnWfZHVwrm3eM5BTdbXff+d04DW1eyCl1TaIO38mQgDt7sxP9afiSgdUM2HASA4tKLbrtkE5Zfjy6tLu5XrWhfT9tIJ231JMQyOQdkh1Yne8rtGWkXYMLSaQMAw8RgI/IM8obt98xY9wqphMfEL7gqe1bWRa/LfziBQwJw0g2+13gm9fhWVqPM08ItzwhFmJ8bqXLfmoiiz+W4ljCVVEDCRFT3u4lVVynq4E52kV2ecsw+fJXglBE3Ji64bCtWUA2LRVXIIynmkpsZqG4AdGzTW68fjH71+DMpyZqgk/xN3FWA8KDd+f+uGkKFNzm7+XGwbfS8d7zP0ZXSSC5vSqcZ63oZlL9R2nWwmm1NC9HgAayNz8i3kYjDm5EI131UmlpNvsSVajpdokQ9Z7wcpEH2TD75WS6/MsSRg0H2x+huSMxFY4Mdqgm+NNnaHr2XPRD2Fc/UAIVAl702PWogeYIKdYhF+ArsKdWqeZZ1Y0bJ4NUsKF9GQFHYChUYBWhgaBcmiKxVR0BH33GIdV6R9uUW4gMP/KljxjVBCZqsuiIrvWDALJpJe+ImiiGf0ZFpMkdt8ivzdbGuhGVMi1iJuiXzzOjNsabm4e7cGe/2Ilr/Xh87GRuqLr5P7FI+EPkgkCToWdhcNeF4mz6ZXQXDhc3x5ae4T8IULvgZxzrNY42ZQQ156W5dZP1z77D2Ggy/ShUcK7jGefpR4e/Hn8dVH/W/z+erj2cWPSWQs4N3E/KSMqDVDJ9r+u+PT7+j61G1ymWB5saKCAwtuD36Eu6ZLRz2aehOVZUUlQBE2yKhEHh6g9v/y5/d4N2Tq7KXCk99NwSc1OKTlOs5G1WBz8fEacLYcdxgt+K7DeA8dBrUFXc871KuQql6yv900EqnjpyklvLmGh9DwUd3GeqHAc761ogjXhMFLryxa2WZideseLmqsiueD8WW/XaUdG31hXW8CEFVdNrRrKWln0Zf6UD1qOJcCaegITG0eGWpTHhL3pqlJWV80f69mnVcaHh/xnPPby8/woENOJIeBS7lDqswLQhQx5nP/I9l88fjV7tEvu+/29968vsXQ5Uq58teahSaz9VD/9xd5cal0CLeywRhYLCF6qY0SseH9Cvlr2c38zSGzYTwO1D4EIX8FnnJhMNyAnnzCPAmX404ZTO45HA53oALhQlz2BRobd2gHz+V4rthUeDhG4rbKahSA2p639db0uvkk9Wl6Cb90r7lfe/r11PaB/qn/r87e5NcNMPrXvn7Ou61vstxjvm2I6qn9b57DBTIc6WmQ21/omQ2/wJilF1H8ZZdU9St6yOfDJD1eKtIglhZP5VBHbjPyJu+q3FiBTuWfeDPilDUk9NdfnuqBpHzVw9QWFKKiEb9BJSBWae8GfTvjP6rKJR8GswUif6Cw3NsYF5p6R1fqRN099yKOUzxLIBWs2dx7QD0HVKbjLLkX7lCPV3hvtXKlE9Tb88OrasLPt0DyoUzb0iZWswTAen8HCYgmXfjtjtSSlc2oFhsKPbupP3nROOozjYCN859rBG/rmxoBG65/i3AL0bTpdDDyrGFpY47/DrnDbCcO17yY8IQ4jCBQTYsfybwGQH2HtxAGAG4GVeS5aUAsVjKo9ft7L1ZPPg/DKDQJXSx5S4p20vt8NVTJYidyXdCMFhzeVU3OAvM0z/NYdiFep1Ku3soLtKgAmBZYh0GA9INssstXsu9XlvEAHIYkqF8KUTBn7XEEK3vTCawFZXBIXYJ7CoxUJxKHnttTHFSA0fJipCodry3ZfffuzTs4t/iP3LW/kHm//6mB08/x6R/NyXH/Y7Jz9fHi7M/v9C3x7sXF2cWGT5SpJW/T1Yfm38MFrQ3Ik9pBT447mbhAmyCwRciffh20YWV4QzOCL1m/mDCZ7CH/kwAFpqGXxx9OG+0o7"; }

//=============================================================================
// Game_Event
//=============================================================================

Yanfly.SEL.Game_Event_locate = Game_Event.prototype.locate;
Game_Event.prototype.locate = function(x, y) {
    DataManager.processSELNotetags2(this.event());
    Yanfly.SEL.Game_Event_locate.call(this, x, y);
    if (!$gameTemp._bypassLoadLocation) this.loadLocation();
    this.saveLocation();
};

Yanfly.SEL.Game_Event_updateMove = Game_Event.prototype.updateMove;
Game_Event.prototype.updateMove = function() {
    Yanfly.SEL.Game_Event_updateMove.call(this);
    this.saveLocation();
};

Game_Event.prototype.isSaveLocation = function() {
    if ($gameMap.isSaveEventLocations()) return true;
    if (this.event().saveEventLocation === undefined) {
      DataManager.processSELNotetags2(this.event());
    }
    return this.event().saveEventLocation;
};

Game_Event.prototype.saveLocation = function() {
    if (!this.isSaveLocation()) return;
    $gameSystem.saveEventLocation($gameMap.mapId(), this);
};

Game_Event.prototype.isLoadLocation = function() {
    if (!this.isSaveLocation()) return false;
    return $gameSystem.isSavedEventLocation($gameMap.mapId(), this.eventId());
};

Game_Event.prototype.loadLocation = function() {
    if (!this.isLoadLocation()) return;
    var x = $gameSystem.getSavedEventX($gameMap.mapId(), this.eventId());
    var y = $gameSystem.getSavedEventY($gameMap.mapId(), this.eventId());
    this.setPosition(x, y);
    var dir = $gameSystem.getSavedEventDir($gameMap.mapId(), this.eventId());
    $gameTemp._loadLocationDirection = dir;
};

Yanfly.SEL.Game_Event_setupPageSettings =
  Game_Event.prototype.setupPageSettings;
Game_Event.prototype.setupPageSettings = function() {
  Yanfly.SEL.Game_Event_setupPageSettings.call(this);
  if ($gameTemp._loadLocationDirection) {
    this.setDirection($gameTemp._loadLocationDirection);
    $gameTemp._loadLocationDirection = undefined;
  }
};


// @FIX - Kit9 Studio LTD  (2023)
// Coffin of Andy and Leyley

// Clear temp variable if page is cleared.
// Otherwise clear pages will leave temp
// variable lingering for the next page.

Yanfly.SEL.Game_Event_clearPageSettings = Game_Event.prototype.clearPageSettings;
Game_Event.prototype.clearPageSettings = function() {

  Yanfly.SEL.Game_Event_clearPageSettings.call(this);
  $gameTemp._loadLocationDirection = undefined;
};

Game_Event.prototype.resetLocation = function() {
    Yanfly.SEL.Game_Event_locate.call(this, this.event().x, this.event().y);
    this.setDirection(this._originalDirection);
    this.saveLocation();
};

//=============================================================================
// Game_Interpreter
//=============================================================================

Yanfly.SEL.Game_Interpreter_pluginCommand =
    Game_Interpreter.prototype.pluginCommand;
Game_Interpreter.prototype.pluginCommand = function(command, args) {
  Yanfly.SEL.Game_Interpreter_pluginCommand.call(this, command, args)
  if (command === 'ResetAllEventLocations') $gameMap.resetAllEventLocations();
};

// Set Event Location
Yanfly.SEL.Game_Interpreter_command203 = Game_Interpreter.prototype.command203;
Game_Interpreter.prototype.command203 = function() {
    $gameTemp._bypassLoadLocation = true;
    var result = Yanfly.SEL.Game_Interpreter_command203.call(this);
    $gameTemp._bypassLoadLocation = undefined;
    return result;
};

//=============================================================================
// End of File
//=============================================================================
