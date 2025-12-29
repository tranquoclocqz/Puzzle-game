const board = document.querySelector("#puzzle-board");
const size = 4;

// tile size (px)
const tileSize = 100;

// store DOM elements
let tiles = [];
let countMove = 0;
let deltaTime = 0;
let _timer;

let matrix = [];

const initGame = () => {
    board.innerHTML = '';
    tiles = [];
    matrix = [];
    countMove = 0;
    deltaTime = 0;
    document.querySelector("#count_move").innerText = 0;

    // create initial matrix data
    let count = 0;
    for (let r = 0; r < size; r++) {
        let row = [];
        for (let c = 0; c < size; c++) {
            if (r === size - 1 && c === size - 1) {
                row.push(null);
            } else {

                row.push(count);

                // create DOM
                createTile(count, r, c);

                count++;
            }
        }
        matrix.push(row);
    }
    console.log(matrix)
}

const createTile = (val, row, col) => {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.id = `tile-${val}`;

    // crop background image to corret original position
    const bgX = (val % size) * tileSize;
    const bgY = Math.floor(val / size) * tileSize;
    tile.style.backgroundPosition = `-${bgX}px -${bgY}px `;

    // set current position on the board
    setPosition(tile, row, col);

    board.appendChild(tile);

    tiles.push(tile);

    // click event
    tile.onclick = () => handleMove(val);
}


// find current position (row,col) of a tile value in the matrix
const findPosition = (val) => {
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (matrix[r][c] === val) {
                return { r, c };
            }
        }
    }
    return null;
}

// find empty slot position
const findEmpty = () => {
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (matrix[r][c] === null) {
                return { r, c };
            }
        }
    }
}

const handleMove = (val) => {

    // position of clicked tile
    const pos = findPosition(val);
    // position of empty slot
    const empty = findEmpty();

    // check adjacency (distance = 1)
    const diff = Math.abs(pos.r - empty.r) + Math.abs(pos.c - empty.c);
    if (diff === 1) {
        // swap in matrix
        matrix[empty.r][empty.c] = val;
        matrix[pos.r][pos.c] = null;

        // Update UI, move tile to empty slot
        const tileEl = document.querySelector(`#tile-${val}`);
        setPosition(tileEl, empty.r, empty.c);

        countMove++;
        document.querySelector("#count_move").innerText = countMove;

        // check win
        // wait for animation to finish slightly before notifying
        setTimeout(checkWin, 200);
    }
}

const checkWin = () => {
    // [0,1,2,3]
    // [4,5,6,7]
    // [8,9,10,11]
    // [12,13,14,null]
    // check matrix order
    let expected = 0;
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            // if last cell, must be null
            if (r === size - 1 && c === size - 1) {
                if (matrix[r][c] !== null) return;
            } else {
                if (matrix[r][c] !== expected) return;
                expected++;
            }
        }
    }

    clearInterval(_timer);
    alert('Winner');
}

const timer = () => {
    deltaTime++;
    const h = Math.floor(deltaTime / 3600);
    const m = Math.floor((deltaTime % 3600) / 60);
    const s = (deltaTime % 60);

    // format to 2 digits
    const hDisplay = h.toString().padStart(2, '0');
    const mDisplay = m.toString().padStart(2, '0');
    const sDisplay = s.toString().padStart(2, '0');

    document.querySelector("#timer").innerText = `${hDisplay}:${mDisplay}:${sDisplay}`;
}

// set position (top/left) for tile
const setPosition = (el, row, col) => {
    el.style.left = col * tileSize + 'px';
    el.style.top = row * tileSize + 'px';
}

const newGame = () => {
    countMove = 0;
    _timer = setInterval(timer, 1000);
    deltaTime = 0;
    document.querySelector("#count_move").innerText = 0;

    // perform 200 valid random moves
    for (let i = 0; i < 200; i++) {
        const empty = findEmpty();
        const neighbors = [];

        // find neighbors around empty slot
        if (empty.r > 0) {
            // up
            neighbors.push(matrix[empty.r - 1][empty.c])
        }
        if (empty.r < size - 1) {
            // down
            neighbors.push(matrix[empty.r + 1][empty.c])
        }

        if(empty.c > 0) {
            // left
            neighbors.push(matrix[empty.r][empty.c - 1]);
        }

        if(empty.c < size - 1) {
            // right
            neighbors.push(matrix[empty.r][empty.c + 1]);
        }

        // randomly selet a neighbor to swap
        const randomVal = neighbors[Math.floor(Math.random() * neighbors.length)];

        // swap logic identical to handleMove but without checkWin
        const pos = findPosition(randomVal);
        matrix[empty.r][empty.c] = randomVal;
        matrix[pos.r][pos.c] = null;
        const tileEl = document.querySelector(`#tile-${randomVal}`);
        setPosition(tileEl, empty.r, empty.c);

    }
}

initGame();
// auto suffle when game starts
setTimeout(newGame, 1000);