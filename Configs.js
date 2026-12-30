export const buttonConfigs = {
  playerpos: {
    label: 'Playerpos',
    buildContent: (state) => `
      <div class="inputText">
        <label>Chunk X</label>
        <input type="text" value="${state.pp.playerPosChunkX}">
      </div>
      <div class="inputText">
        <label>Chunk Z</label>
        <input type="text" value="${state.pp.playerPosChunkZ}">
      </div>
      <div class="inputText">
        <label>Inner Chunk X</label>
        <input type="text" value="${state.pp.playerPosInnerX}">
      </div>
      <div class="inputText">
        <label>Inner Chunk Z</label>
        <input type="text" value="${state.pp.playerPosInnerZ}">
      </div>
      <div class="inputSelect">
        <label>Select Zone</label>
        <select id="ppSelectedZone">
          ${state.zones.map(item => `
            <option value="${item}" ${item === state.pp.playerPosZone ? 'selected' : ''}>
              ${item}
            </option>`).join('')}
        </select>
      </div>
      <span id="ppError"></span>
      <button class="ddButton" id="ppButton">Save</button>
    `
  }
}