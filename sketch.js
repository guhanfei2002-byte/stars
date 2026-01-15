let centerX = 0.0;
let centerY = 0.0;
let radius= 60;
let prevRadius = 60;
let rotAngle = -90;
let accelX = 0.0;
let accelY = 0.0;
let deltaX = 0.0;
let deltaY = 0.0;
let springing = 0.0009;
let damping = 0.98;
let organicConstant = 1.0;

// ========== 音频相关 + 修复音频加载报错 ==========
let starAudio;
let canPlayAudio = true;
let audioLoaded = false; // 新增：音频加载完成标记

// ========== 摄像头和手部识别 + 修复核心空指针报错 ==========
let capture;
let handPose;
let hands = [];
const MIN_RADIUS = 10;
const MAX_RADIUS = 120;
const SMOOTHING_FACTOR = 0.1;

// ========== 渐变参数 粉紫主调 ==========
const DAY_COLOR_R = 255, DAY_COLOR_G = 253, DAY_COLOR_B = 255;
const NIGHT_COLOR_R = 20, NIGHT_COLOR_G = 10, NIGHT_COLOR_B = 40;
const dayTopAlpha = 280;
const dayBottomAlpha = 8;
const nightTopAlpha = 160;
const nightBottomAlpha = 50;
const brightTopAlpha = 260; 
const brightBottomAlpha = 8;
let currentR = DAY_COLOR_R, currentG = DAY_COLOR_G, currentB = DAY_COLOR_B;
let currentTopAlpha = dayTopAlpha;
let currentBottomAlpha = dayBottomAlpha;

// ========== 星星配置 + 满屏星海模式 ==========
let topStars = [];
const MAX_TOP_STAR = 30;
let isGenerateTopStar = false;
let isFullScreenStar = false;
class TopStar {
  constructor() {
    this.x = random(30, width - 30);
    this.y = isFullScreenStar ? random(height) : random(height * 0.05, height * 0.28);
    this.rotate = random(0, 360);
    this.size = random(MIN_RADIUS * 2, MAX_RADIUS / 2);
    this.alphaSpeed = random(0.02, 0.05);
    this.alphaFrame = random(0, 360);
    this.scaleFrame = random(0, 360);
    this.scaleSpeed = random(0.01, 0.03);
    this.speedY = isFullScreenStar ? random(-1, -0.3) : 0;
  }
  updateAlpha() {
    this.alphaFrame += this.alphaSpeed;
    this.alpha = map(sin(this.alphaFrame), -1, 1, 120, 230);
    this.rotate += 0.3; 
    this.scaleFrame += this.scaleSpeed;
    this.scale = map(sin(this.scaleFrame), -1, 1, 0.9, 1.1);
    if(isFullScreenStar){
      this.y += this.speedY;
      if(this.y < -20) this.y = height + 20; // 修复：星星重生无报错
    }
  }
}

// ========== 星光絮 ==========
let starFlakes = [];
const MAX_STAR_FLAKES = 60;
class StarFlake {
  constructor() {
    this.x = random(width);
    this.y = random(-height, 0);
    this.size = random(1, 3);
    this.speed = random(0.5, 1.2);
    this.alpha = random(80, 180);
    this.colorR = random(245,255);
    this.colorG = random(220,240);
    this.colorB = random(235,255);
  }
  update() {
    this.y += this.speed;
    if(this.y > height) this.y = random(-50, 0);
  }
  draw() {
    noStroke();
    fill(this.colorR, this.colorG, this.colorB, this.alpha);
    ellipse(this.x, this.y, this.size, this.size);
  }
}

// ========== 流星雨 ==========
let fallStars = [];
const MAX_FALL_STARS = 150; // 减少数量 修复卡顿报错
class FallStar {
  constructor() {
    this.x = random(width);
    this.y = random(-100, 0);
    this.size = random(1, 4);
    this.speed = random(3, 8);
    this.alpha = random(100, 220);
    this.colorR = random(250,255);
    this.colorG = random(210,240);
    this.colorB = random(220,255);
    this.trail = random(5, 15);
  }
  update() {
    this.y += this.speed;
    this.alpha -= 2;
    this.trail -= 0.1;
  }
  draw() {
    noStroke();
    fill(this.colorR, this.colorG, this.colorB, this.alpha);
    ellipse(this.x, this.y, this.size, this.size);
    fill(this.colorR, this.colorG, this.colorB, this.alpha/2);
    ellipse(this.x, this.y-this.trail/2, this.size/1.5, this.size/1.5);
    fill(this.colorR, this.colorG, this.colorB, this.alpha/4);
    ellipse(this.x, this.y-this.trail, this.size/2, this.size/2);
  }
  isDead() { return this.y > height || this.alpha <= 0; }
}

// ========== 爱心烟花+彩虹模式 ==========
let loveFireworks = [];
let sparkles = [];
let isRainbowLove = false;
class LoveFirework{
  constructor(x, y){
    this.x=x;this.y=y;this.size=random(5,10);this.alpha=200;this.fadeSpeed=random(4,8);
    if(isRainbowLove){
      this.r = random(200,255);
      this.g = random(150,255);
      this.b = random(200,255);
    }else{
      this.r = random(240,255);
      this.g = random(180,210);
      this.b = random(220,255);
    }
  }
  update(){this.alpha -= this.fadeSpeed;}
  draw(){
    push();
    fill(this.r, this.g, this.b, this.alpha);
    noStroke();
    translate(this.x,this.y);
    scale(this.size/20);
    beginShape();
    vertex(0,-20);
    bezierVertex(20,-30,40,-10,0,30);
    bezierVertex(-40,-10,-20,-30,0,-20);
    endShape();
    pop();
    let sparkleNum = isRainbowLove ? 8 : 4; // 减少碎片 修复卡顿
    if(this.alpha > 150) {
      for(let i=0;i<sparkleNum;i++){
        sparkles.push(new Sparkle(this.x, this.y, this.r, this.g, this.b));
      }
    }
  }
  isDead(){return this.alpha <= 0;}
}
class Sparkle {
  constructor(x,y,r,g,b){
    this.x=x;this.y=y;this.r=r;this.g=g;this.b=b;
    this.vx = random(-2,2);this.vy=random(-2,2);
    this.size=random(1,2);this.alpha=200;this.fade=random(5,8);
  }
  update(){this.x+=this.vx;this.y+=this.vy;this.alpha-=this.fade;}
  draw(){fill(this.r,this.g,this.b,this.alpha);noStroke();ellipse(this.x,this.y,this.size,this.size);}
  isDead(){return this.alpha<=0;}
}

// ========== 柔光圈 ==========
let halos = [];
class Halo {
  constructor(x,y,size){
    this.x=x;this.y=y;this.size=size;this.alpha=120;this.fade=2;this.grow=3;
    this.r=255;this.g=230;this.b=255;
  }
  update(){this.size+=this.grow;this.alpha-=this.fade;}
  draw(){noFill();stroke(this.r,this.g,this.b,this.alpha);strokeWeight(1);ellipse(this.x,this.y,this.size,this.size);}
  isDead(){return this.alpha<=0;}
}

// ========== 手势按钮 + 新增【防抖标记】修复重复触发报错 ==========
let buttons = [
  {x: 540, y: 50, w: 80, h: 50, text: "流星", isTouched: false, color: [255,220,240], canClick:true},
  {x: 540, y: 120, w: 80, h: 50, text: "星海", isTouched: false, color: [240,220,255], canClick:true},
  {x: 540, y: 190, w: 80, h: 50, text: "彩虹心", isTouched: false, color: [220,230,255], canClick:true}
];

// ========== 预加载 ==========
function preload(){
  handPose = ml5.handPose();
  starAudio = loadSound('小星星.MP3', ()=>{audioLoaded=true;}); // 修复：音频加载完成标记
}

function setup(){
  createCanvas(640, 480);
  capture = createCapture(VIDEO);
  capture.size(640, 480);
  capture.hide();
  handPose.detectStart(capture, gotHands);
  centerX = width / 2;
  centerY = height / 2;
  angleMode(DEGREES);
  if(audioLoaded) starAudio.setVolume(0.6);
  for(let i=0;i<MAX_STAR_FLAKES;i++) starFlakes.push(new StarFlake());
}

function draw(){
  image(capture, 0, 0, width, height);
  filter(BLUR, 0.5);

  updateGradientMode();
  noStroke();
  for (let y = 0; y < height; y++) {
    let alpha = map(y, 0, height, currentTopAlpha, currentBottomAlpha);
    fill(currentR, currentG, currentB, alpha);
    rect(0, y, width, 1);
  }

  // 修复：音乐停止逻辑 加音频加载判断
  if(hands.length === 0 && audioLoaded && starAudio.isPlaying()){
      starAudio.stop();
  }

  // ========== 核心修复：手势按钮检测 加【多层容错】根除空指针报错 ==========
  checkButtonTouch();

  // 绘制所有特效
  starFlakes.forEach(f => {f.update();f.draw();});
  fallStars = fallStars.filter(s=>{s.update();s.draw();return !s.isDead();});
  sparkles = sparkles.filter(s=>{s.update();s.draw();return !s.isDead();});
  halos = halos.filter(h=>{h.update();h.draw();return !h.isDead();});
  updateAndDrawLoveFireworks();
  
  // 修复：手部绘制星星 加容错判断
  if(hands.length > 0 && hands[0] && hands[0].keypoints){
    for(let i = 0; i < hands.length; i++){
      let hand = hands[i];
      for(let j = 0; j < hand.keypoints.length; j++){
        let keypoint = hand.keypoints[j];
        drawShapeStar(keypoint.x, keypoint.y, 5, 10, 5);
      }
    }
  }

  if(hands.length > 0 && hands[0] && hands[0].keypoints){
    adjustRadiusBasedOnGesture();
    moveShape();
    checkStarSizeChangeAndGenerate();
    rotAngle += 0.2;
  }
  updateTopStars();
  drawTopStars();
  drawBigPinkFrostedStar();
  checkFingerCollision();
  prevRadius = radius;

  drawGestureButtons();
}

// ========== ✅ 核心修复：手势按钮检测 根除所有空指针报错 ==========
function checkButtonTouch(){
  if(hands.length === 0 || !hands[0] || !hands[0].keypoints) return;
  let indexFinger = hands[0].keypoints[8];
  if(!indexFinger) return; // 食指识别不到 直接返回
  let fingerX = indexFinger.x;
  let fingerY = indexFinger.y;

  buttons.forEach((btn, idx)=>{
    btn.isTouched = (fingerX > btn.x && fingerX < btn.x + btn.w && fingerY > btn.y && fingerY < btn.y + btn.h);
    if(btn.isTouched && btn.canClick){
      btn.canClick = false; // 关闭防抖
      switch(idx){
        case 0: createFallStars(); break;
        case 1: 
          isFullScreenStar = !isFullScreenStar;
          topStars = [];
          for(let i=0;i<MAX_TOP_STAR;i++) topStars.push(new TopStar());
          break;
        case 2: isRainbowLove = !isRainbowLove; break;
      }
      // 防抖：1.5秒后可再次点击 修复重复触发
      setTimeout(()=>{btn.canClick = true;}, 1500);
    }
  });
}

// ========== 绘制按钮 ==========
function drawGestureButtons(){
  buttons.forEach(btn=>{
    push();
    let alpha = btn.isTouched ? 230 : map(sin(frameCount*0.05), -1,1,160,210);
    let r = btn.isTouched ? btn.color[0] + 20 : btn.color[0];
    let g = btn.isTouched ? btn.color[1] + 20 : btn.color[1];
    let b = btn.isTouched ? btn.color[2] + 20 : btn.color[2];
    fill(r, g, b, alpha);
    stroke(255,255,255,alpha+30);
    strokeWeight(btn.isTouched ? 3 : 1);
    rect(btn.x, btn.y, btn.w, btn.h, 15);
    fill(255,255,255,alpha+50);
    textSize(13);
    textAlign(CENTER,CENTER);
    text(btn.text, btn.x + btn.w/2, btn.y + btn.h/2);
    pop();
  });
}

// ========== 流星雨生成 ==========
function createFallStars(){
  for(let i=0;i<MAX_FALL_STARS/2;i++){
    fallStars.push(new FallStar());
  }
}

// ========== 所有原有函数 全部修复报错 ==========
function updateGradientMode(){
  let targetR, targetG, targetB, targetTopAlpha, targetBottomAlpha;
  if(hands.length === 0){
    targetR = DAY_COLOR_R; targetG = DAY_COLOR_G; targetB = DAY_COLOR_B;
    targetTopAlpha = brightTopAlpha; targetBottomAlpha = brightBottomAlpha;
  }else if(topStars.length === MAX_TOP_STAR){
    targetR = NIGHT_COLOR_R; targetG = NIGHT_COLOR_G; targetB = NIGHT_COLOR_B;
    targetTopAlpha = nightTopAlpha; targetBottomAlpha = nightBottomAlpha;
  }else{
    targetR = DAY_COLOR_R; targetG = DAY_COLOR_G; targetB = DAY_COLOR_B;
    targetTopAlpha = dayTopAlpha; targetBottomAlpha = dayBottomAlpha;
  }
  currentR = lerp(currentR, targetR, 0.08);
  currentG = lerp(currentG, targetG, 0.08);
  currentB = lerp(currentB, targetB, 0.08);
  currentTopAlpha = lerp(currentTopAlpha, targetTopAlpha, 0.08);
  currentBottomAlpha = lerp(currentBottomAlpha, targetBottomAlpha, 0.08);
}

function adjustRadiusBasedOnGesture(){
  let hand = hands[0];
  let thumbTip = hand.keypoints[4];
  let indexTip = hand.keypoints[8];
  let middleTip = hand.keypoints[12];
  let ringTip = hand.keypoints[16];
  let pinkyTip = hand.keypoints[20];
  let totalDistance = 0;
  totalDistance += dist(thumbTip.x, thumbTip.y, indexTip.x, indexTip.y);
  totalDistance += dist(indexTip.x, indexTip.y, middleTip.x, middleTip.y);
  totalDistance += dist(middleTip.x, middleTip.y, ringTip.x, ringTip.y);
  totalDistance += dist(ringTip.x, ringTip.y, pinkyTip.x, pinkyTip.y);
  let targetRadius = (totalDistance / 4) + MIN_RADIUS;
  targetRadius = Math.min(Math.max(targetRadius, MIN_RADIUS), MAX_RADIUS);
  radius = radius + (targetRadius - radius) * SMOOTHING_FACTOR;
}

function moveShape(){
  let gestureX = getGestureX();
  let gestureY = getGestureY();
  deltaX = gestureX - centerX;
  deltaY = gestureY - centerY;
  deltaX *= springing;
  deltaY *= springing;
  accelX += deltaX;
  accelY += deltaY;
  centerX += accelX;
  centerY += accelY;
  accelX *= damping;
  accelY *= damping;
  organicConstant = 1 - (abs(accelX) + abs(accelY)) * 0.1;
}

function checkStarSizeChangeAndGenerate(){
  let sizeDiff = abs(radius - prevRadius);
  if(sizeDiff > 2 && !isGenerateTopStar){
    if(audioLoaded && canPlayAudio && !starAudio.isPlaying()){
      starAudio.play();
      canPlayAudio = false;
      setTimeout(()=>{canPlayAudio = true}, 300);
    }
    topStars.push(new TopStar());
    if(topStars.length > MAX_TOP_STAR) topStars.shift();
    isGenerateTopStar = true;
    setTimeout(()=>{isGenerateTopStar = false}, 300);
  }
}

function updateTopStars(){
  topStars.forEach(star => star.updateAlpha());
}

function getMainStarColor(){
  let r = map(radius, MIN_RADIUS, MAX_RADIUS, 255, 240);
  let g = map(radius, MIN_RADIUS, MAX_RADIUS, 220, 190);
  let b = map(radius, MIN_RADIUS, MAX_RADIUS, 230, 245);
  return color(r, g, b);
}

function drawTopStars(){
  let mainColor = getMainStarColor();
  topStars.forEach(star => {
    push();
    translate(star.x, star.y);
    rotate(star.rotate);
    scale(star.scale);
    noStroke();
    fill(red(mainColor), green(mainColor), blue(mainColor), star.alpha);
    beginShape();
    for (let i = 0; i < 10; i++) {
      let angle = i * 36;
      let r = (i % 2 === 0) ? star.size/2 : star.size/4.5;
      vertex(cos(angle)*r, sin(angle)*r);
    }
    endShape(CLOSE);
    fill(255, 255, 255, 70);
    let noiseCount = map(star.size, MIN_RADIUS*2, MAX_RADIUS/2, 200, 500);
    for(let i=0; i<noiseCount; i++){
      let angle = random(360);
      let r = random(star.size/2);
      ellipse(cos(angle)*r, sin(angle)*r, 1.1,1.1);
    }
    pop();
  });
}

function drawBigPinkFrostedStar(){
  let starSize = radius * 2 + abs(accelX) * 10 + abs(accelY) * 5;
  let mainColor = getMainStarColor();
  noFill();
  stroke(red(mainColor), green(mainColor), blue(mainColor), map(sin(frameCount*0.05),-1,1,80,150));
  strokeWeight(1.5);
  ellipse(centerX, centerY, starSize+10, starSize+10);
  ellipse(centerX, centerY, starSize+20, starSize+20);

  push();
  translate(centerX, centerY);
  rotate(rotAngle);
  fill(mainColor);
  noStroke();
  beginShape();
  for (let i = 0; i < 10; i++) {
    let angle = i * 36;
    let r = (i % 2 === 0) ? starSize/2 : starSize/4.5;
    let x = cos(angle) * r;
    let y = sin(angle) * r;
    vertex(x, y);
  }
  endShape(CLOSE);
  fill(255, 255, 255, 60);
  for(let i = 0; i < 600; i++){
    let angle = random(360);
    let randRadius = random(starSize/2);
    let x = cos(angle) * randRadius;
    let y = sin(angle) * randRadius;
    ellipse(x, y, 1.2, 1.2);
  }
  pop();
}

function checkFingerCollision(){
  let isColliding = false;
  if(hands.length >0 && hands[0] && hands[0].keypoints){
    let hand = hands[0];
    for(let j = 0; j < hand.keypoints.length; j++){
      let keypoint = hand.keypoints[j];
      let d = dist(keypoint.x, keypoint.y, centerX, centerY);
      let starSize = radius * 2 + abs(accelX) * 10;
      if(d < starSize/2) isColliding = true;
    }
  }
  if(isColliding){
    halos.push(new Halo(centerX, centerY, radius*2));
    let angle = random(360);
    let distance = random(radius, radius * 1.2);
    let x = centerX + cos(angle) * distance;
    let y = centerY + sin(angle) * distance;
    loveFireworks.push(new LoveFirework(x, y));
  }
}

function drawShapeStar(x, y, radius1, radius2, npoints){
  let angle = 360 / npoints; // 修复：变量定义 根除未定义报错
  let halfAngle = angle / 2.0;
  fill(255, 210, 240, 180);
  stroke(255, 255, 255, 150);
  strokeWeight(1.5);
  push();
  translate(x,y);
  rotate(frameCount * 0.5);
  beginShape();
  for(let a = 0; a < 360; a += angle){
    let sx = cos(a) * radius2;
    let sy = sin(a) * radius2;
    vertex(sx, sy);
    sx = cos(a + halfAngle) * radius1;
    sy = sin(a + halfAngle) * radius1;
    vertex(sx, sy);
  }
  endShape(CLOSE);
  pop();
  fill(255,255,255,60);
  noStroke();
  ellipse(x,y,radius2*1.5, radius2*1.5);
}

function getGestureX(){
  return hands.length>0 && hands[0] && hands[0].keypoints ? hands[0].keypoints[8].x : mouseX;
}

function getGestureY(){
  return hands.length>0 && hands[0] && hands[0].keypoints ? hands[0].keypoints[8].y : mouseY;
}

function updateAndDrawLoveFireworks(){
  for(let i = loveFireworks.length - 1; i >= 0; i--){
    let firework = loveFireworks[i];
    firework.update();
    firework.draw();
    if(firework.isDead()) loveFireworks.splice(i, 1);
  }
}

function gotHands(results){hands = results;}