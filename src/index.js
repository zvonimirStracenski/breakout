const start_popup = document.getElementById("start_popup");
const canvas = document.getElementById("myCanvas");
const context = canvas.getContext("2d");

const canvas_width = 800;
const canvas_height = 500;

const num_blocks = 50;
let num_rows = Math.ceil(num_blocks / 10);
let num_cols = Math.min(num_blocks, 10);

const block_colors = ['rgb(153, 51, 0)',
                      'rgb(255, 0, 0)',
                      'rgb(255, 153, 204)',
                      'rgb(0, 255, 0)',
                      'rgb(255, 255, 153)'
];

const block_width = 50;
const block_height = 20;

function drawBat(bat){
    context.beginPath();
    context.fillStyle = `rgb(211, 211, 211)`;
    context.fillRect(bat.x, bat.y, bat.width, bat.height);
    context.stroke();
}

function drawBall(ball){
    context.fillStyle = "white";
    context.fillRect(Math.round(ball.x), Math.round(ball.y), ball.side_len, ball.side_len);
}

const edge_color = "rgba(255, 255, 255, 0.45)";
const top_bottom_color = "rgba(0, 0, 0, 0.4)";
function draw3DBlock(x, y, width, height, color) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);

    context.fillStyle = edge_color;
    context.fillRect(x, y, width, 3);
    context.fillRect(x, y, 3, height);

    context.fillStyle = top_bottom_color;
    context.fillRect(x, y + height - 3, width, 3);
    context.fillRect(x + width - 3, y, 3, height);
}

const block_x_start = 15;
const block_y_start = 50;
const glow_color = "white";
const horizontal_gap = 30;
const vertical_gap = 15;

let blocks = [];

function drawRectangles(bat, ball){
    let remaining_blocks = num_blocks;

    context.shadowColor = glow_color;
    context.shadowBlur = 10;

    // cigle
    for(let row = 0; row < num_rows; row++){
        context.fillStyle = block_colors[row % block_colors.length];
        let y = block_y_start + row * (block_height + vertical_gap);
        for(let col = 0; col < num_cols && remaining_blocks > 0; col++, remaining_blocks--){
            let x = block_x_start + col * (block_width + horizontal_gap);
            blocks.push({x, y, active: true});

            draw3DBlock(x, y, block_width, block_height, block_colors[row % block_colors.length]);
        }
    }
    context.shadowBlur = 0;

    // palica
    drawBat(bat);

    // loptica
    drawBall(ball);
}

function write_text(num_points, max_points){
    context.clearRect(0, 0, canvas_width, 30);

    const left_txt = "Broj bodova: " + num_points;
    const right_txt = "Max bodova: " + max_points;

    context.font = "15px Helvetica";
    context.fillStyle = "white";

    context.textAlign = "left";
    context.fillText(left_txt, 20, 20);

    context.textAlign = "right";
    context.fillText(right_txt, canvas_width - 100, 20);
}

function moveRect(x, y, dx, dy, width, height, speed, ball){
    context.clearRect(Math.round(x), Math.round(y), width, height);

    ball.x += dx * speed;
    ball.y += dy * speed;

    drawBall(ball);
}

// pokazi start karticu
start_popup.showModal();
start_popup.addEventListener("cancel", e => {
    e.preventDefault();
});

let bat = null;
let ball = null;
let num_points = 0;
let max_points = 0;
let gameStarted = false;

const keys = {};

document.addEventListener("keydown", 
    e => keys[e.key.toLowerCase()] = true);
document.addEventListener("keyup", 
    e => keys[e.key.toLowerCase()] = false);

const bat_speed = 5;
function updateBat() {
    let dx = 0;

    if (keys["a"] || keys["arrowleft"]){
        dx -= 1;
    }
    if (keys["d"] || keys["arrowright"]){
        dx += 1;
    }
    if (dx === 0) return;

    context.clearRect(bat.x, bat.y, bat.width, bat.height);
    bat.x = Math.max(0, Math.min(canvas_width - bat.width, bat.x + dx * bat_speed));
    drawBat(bat);
}

document.addEventListener("keydown", event => {
    if(event.repeat) return;
    if(start_popup.open && event.code === "Space") {
        event.preventDefault();
        start_popup.close();
        startGame();
    }
});

function deleteBlock(x, y){
    const row = (y - block_y_start) % (block_height + vertical_gap);
    const col = (x - block_x_start) % (block_width + horizontal_gap);
    console.log(row, col);
}

function isHitting(a, b, ball){
    return a.x < b.x + block_width
        && a.x + ball.side_len > b.x
        && a.y < b.y + block_height
        && a.y + ball.side_len > b.y;
}

function checkCollision(dx, dy, speed){
    const nextX = {x: ball.x + dx * speed, y: ball.y};
    const nextY = {x: ball.x, y: ball.y + dy * speed};

    // lijevi ili desni zid
    if(nextX.x < 0 || nextX.x + ball.side_len > canvas_width) {
        dx *= -1;
    }

    // gornji zid
    if(nextY.y < 35) {
        dy *= -1;
    }

    // palica
    const nextBallX = ball.x + dx * speed;
    const nextBallY = ball.y + dy * speed;

    const horizontalOverlap =
        nextBallX + ball.side_len > bat.x &&
        nextBallX < bat.x + bat.width;

    const verticalOverlap =
        nextBallY + ball.side_len > bat.y &&
        nextBallY < bat.y + bat.height;

    if (horizontalOverlap && verticalOverlap) {

        // vrh palice
        if (ball.y + ball.side_len <= bat.y && dy > 0) {
            dy *= -1;
        }
        // strana
        else {
            dx *= -1;
        }
    }

    // cigle
    for(let block of blocks){
        if (!block.active) continue;

        const hitX = isHitting(nextX, block, ball);
        const hitY = isHitting(nextY, block, ball);

        if(hitX){
            dx *= -1;
        }
        if(hitY){
            dy *= -1;
        }
        if(hitX || hitY){
            block.active = false;
            speed += 0.1;
            context.clearRect(block.x - 10, block.y - 10, block_width + 20, block_height + 20);
            ++num_points;
            if(num_points > max_points){
                max_points = num_points;
                localStorage.setItem("max_points", num_points);
            }
            write_text(num_points, max_points);
            break;
        }
    }
    return [dx, dy, speed];
}

const lose_popup = document.getElementById('gameOver_popup');
const win_popup = document.getElementById('win_popup');
const points_txt = document.getElementById('num_points');
const againButtons = document.querySelectorAll('.againButton');

againButtons.forEach(button => {
    button.addEventListener('click', () => {
        button.closest('dialog').close();
        startGame();
    });
});

function endGame(hasWon){
    gameStarted = false;
    if(hasWon){
        win_popup.showModal();
    }
    else{
        points_txt.textContent = "Number of points: " + num_points;
        lose_popup.showModal();
    }
}

function startGame(){
    if (gameStarted) return;
    gameStarted = true;

    // ocisti sve
    blocks = [];
    context.clearRect(0, 0, canvas_width, canvas_height);

    const bat_width = 80;
    const bat_height = 18;
    bat = {
        "width": bat_width,
        "height": bat_height,
        "x": 400 - Math.round(bat_width / 2),
        "y": canvas_height - (10 + bat_height)
    };

    const ball_side_len = 15;
    ball = {
        "side_len": ball_side_len,
        "x": Math.round(bat.x + bat_width / 2 - ball_side_len / 2),
        "y": bat.y - ball_side_len - 1
    };

    // nacrtaj scenu
    drawRectangles(bat, ball);

    if(localStorage.getItem("max_points") === null){
        localStorage.setItem("max_points", "0");
    }
    max_points = Number(localStorage.getItem("max_points"));

    num_points = 0;
    write_text(num_points, max_points);

    let dy = -1; // up
    let dx = 1; // left
    if(Math.random() <= 0.5){
        dx = -1;
    }
    let speed = 1;

    function frame(){
        updateBat();
        [dx, dy, speed] = checkCollision(dx, dy, speed);
        moveRect(ball.x, ball.y, dx, dy, ball.side_len, ball.side_len, speed, ball);

        // sve razbijeno
        if (blocks.every(block => !block.active)) {
            endGame(true);
            return;
        }

        // loptica pala
        if(ball.y > bat.y + bat.height){
            endGame(false);
            return;
        }
        requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
}
