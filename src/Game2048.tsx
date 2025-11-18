import React, { useState, useEffect, useCallback } from 'react';

// 游戏状态枚举
enum GameStatus {
  Playing = 'playing',
  Won = 'won',
  Lost = 'lost'
}

// 方向枚举
enum Direction {
  Up = 'up',
  Down = 'down',
  Left = 'left',
  Right = 'right'
}

// 数字块颜色映射
const TILE_COLORS: Record<number, string> = {
  0: '#cdc1b4',
  2: '#eee4da',
  4: '#ede0c8',
  8: '#f2b179',
  16: '#f59563',
  32: '#f67c5f',
  64: '#f65e3b',
  128: '#edcf72',
  256: '#edcc61',
  512: '#edc850',
  1024: '#edc53f',
  2048: '#edc22e'
};

// 数字块文字颜色
const TEXT_COLORS: Record<number, string> = {
  2: '#776e65',
  4: '#776e65',
  8: '#f9f6f2',
  16: '#f9f6f2',
  32: '#f9f6f2',
  64: '#f9f6f2',
  128: '#f9f6f2',
  256: '#f9f6f2',
  512: '#f9f6f2',
  1024: '#f9f6f2',
  2048: '#f9f6f2'
};

// 数字块文字大小
const TEXT_SIZES: Record<number, string> = {
  2: 'text-3xl',
  4: 'text-3xl',
  8: 'text-3xl',
  16: 'text-3xl',
  32: 'text-3xl',
  64: 'text-3xl',
  128: 'text-2xl',
  256: 'text-2xl',
  512: 'text-2xl',
  1024: 'text-xl',
  2048: 'text-xl'
};

class Game2048Logic {
  private grid: number[][];
  private score: number;
  private bestScore: number;
  private status: GameStatus;

  constructor() {
    this.grid = Array(4).fill(null).map(() => Array(4).fill(0));
    this.score = 0;
    this.bestScore = parseInt(localStorage.getItem('bestScore') || '0', 10);
    this.status = GameStatus.Playing;
    this.initializeGrid();
  }

  // 初始化游戏网格
  private initializeGrid(): void {
    this.addRandomTile();
    this.addRandomTile();
  }

  // 添加随机数字块
  private addRandomTile(): void {
    const emptyCells: [number, number][] = [];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (this.grid[row][col] === 0) {
          emptyCells.push([row, col]);
        }
      }
    }

    if (emptyCells.length > 0) {
      const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      this.grid[row][col] = Math.random() < 0.9 ? 2 : 4;
    }
  }

  // 移动网格
  public move(direction: Direction): boolean {
    // 保存移动前的状态
    const originalGrid = this.grid.map(row => [...row]);
    const originalScore = this.score;

    // 根据方向移动
    switch (direction) {
      case Direction.Up:
        this.moveUp();
        break;
      case Direction.Down:
        this.moveDown();
        break;
      case Direction.Left:
        this.moveLeft();
        break;
      case Direction.Right:
        this.moveRight();
        break;
    }

    // 检查是否有变化
    let hasChanged = false;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (this.grid[row][col] !== originalGrid[row][col]) {
          hasChanged = true;
          break;
        }
      }
      if (hasChanged) break;
    }

    // 如果有变化，则添加新方块并检查游戏状态
    if (hasChanged) {
      this.addRandomTile();
      this.checkGameStatus();
      return true;
    }

    return false;
  }

  // 向左移动
  private moveLeft(): void {
    for (let row = 0; row < 4; row++) {
      // 压缩行（移除0）
      const compressedRow = this.grid[row].filter(val => val !== 0);
      
      // 合并相同相邻数字
      for (let i = 0; i < compressedRow.length - 1; i++) {
        if (compressedRow[i] === compressedRow[i + 1]) {
          compressedRow[i] *= 2;
          this.score += compressedRow[i];
          compressedRow.splice(i + 1, 1);
        }
      }
      
      // 补充0以保持长度为4
      while (compressedRow.length < 4) {
        compressedRow.push(0);
      }
      
      this.grid[row] = compressedRow;
    }
  }

  // 向右移动
  private moveRight(): void {
    for (let row = 0; row < 4; row++) {
      // 压缩行（移除0）
      const compressedRow = this.grid[row].filter(val => val !== 0);
      
      // 合并相同相邻数字（从右到左）
      for (let i = compressedRow.length - 1; i > 0; i--) {
        if (compressedRow[i] === compressedRow[i - 1]) {
          compressedRow[i] *= 2;
          this.score += compressedRow[i];
          compressedRow.splice(i - 1, 1);
          i--; // 调整索引
        }
      }
      
      // 补充0以保持长度为4
      while (compressedRow.length < 4) {
        compressedRow.unshift(0);
      }
      
      this.grid[row] = compressedRow;
    }
  }

  // 向上移动
  private moveUp(): void {
    for (let col = 0; col < 4; col++) {
      // 获取列数据
      const column = [this.grid[0][col], this.grid[1][col], this.grid[2][col], this.grid[3][col]];
      
      // 压缩列（移除0）
      const compressedCol = column.filter(val => val !== 0);
      
      // 合并相同相邻数字
      for (let i = 0; i < compressedCol.length - 1; i++) {
        if (compressedCol[i] === compressedCol[i + 1]) {
          compressedCol[i] *= 2;
          this.score += compressedCol[i];
          compressedCol.splice(i + 1, 1);
        }
      }
      
      // 补充0以保持长度为4
      while (compressedCol.length < 4) {
        compressedCol.push(0);
      }
      
      // 更新网格
      for (let row = 0; row < 4; row++) {
        this.grid[row][col] = compressedCol[row];
      }
    }
  }

  // 向下移动
  private moveDown(): void {
    for (let col = 0; col < 4; col++) {
      // 获取列数据
      const column = [this.grid[0][col], this.grid[1][col], this.grid[2][col], this.grid[3][col]];
      
      // 压缩列（移除0）
      const compressedCol = column.filter(val => val !== 0);
      
      // 合并相同相邻数字（从下到上）
      for (let i = compressedCol.length - 1; i > 0; i--) {
        if (compressedCol[i] === compressedCol[i - 1]) {
          compressedCol[i] *= 2;
          this.score += compressedCol[i];
          compressedCol.splice(i - 1, 1);
          i--; // 调整索引
        }
      }
      
      // 补充0以保持长度为4
      while (compressedCol.length < 4) {
        compressedCol.unshift(0);
      }
      
      // 更新网格
      for (let row = 0; row < 4; row++) {
        this.grid[row][col] = compressedCol[row];
      }
    }
  }

  // 检查游戏状态
  private checkGameStatus(): void {
    // 检查是否获胜
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (this.grid[row][col] === 2048) {
          this.status = GameStatus.Won;
          return;
        }
      }
    }

    // 检查是否失败
    if (this.isGameOver()) {
      this.status = GameStatus.Lost;
      return;
    }

    this.status = GameStatus.Playing;
  }

  // 检查游戏是否结束
  private isGameOver(): boolean {
    // 检查是否有空位
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (this.grid[row][col] === 0) {
          return false;
        }
      }
    }

    // 检查是否有相邻相等的数字
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        if (this.grid[row][col] === this.grid[row][col + 1]) {
          return false;
        }
      }
    }

    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 3; row++) {
        if (this.grid[row][col] === this.grid[row + 1][col]) {
          return false;
        }
      }
    }

    return true;
  }

  // 重新开始游戏
  public restart(): void {
    this.grid = Array(4).fill(null).map(() => Array(4).fill(0));
    this.score = 0;
    this.status = GameStatus.Playing;
    this.initializeGrid();
  }

  // 获取网格数据
  public getGrid(): number[][] {
    return this.grid;
  }

  // 获取分数
  public getScore(): number {
    return this.score;
  }

  // 获取最高分
  public getBestScore(): number {
    return this.bestScore;
  }

  // 更新最高分
  public updateBestScore(): void {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem('bestScore', this.bestScore.toString());
    }
  }

  // 获取游戏状态
  public getStatus(): GameStatus {
    return this.status;
  }
}

const Game2048: React.FC = () => {
  const [game] = useState<Game2048Logic>(() => new Game2048Logic());
  const [grid, setGrid] = useState<number[][]>(game.getGrid());
  const [score, setScore] = useState<number>(game.getScore());
  const [bestScore, setBestScore] = useState<number>(game.getBestScore());
  const [status, setStatus] = useState<GameStatus>(game.getStatus());

  // 更新游戏状态
  const updateGameState = useCallback(() => {
    setGrid(game.getGrid().map(row => [...row]));
    setScore(game.getScore());
    setStatus(game.getStatus());
    
    // 更新最高分
    game.updateBestScore();
    setBestScore(game.getBestScore());
  }, [game]);

  // 处理键盘事件
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (status !== GameStatus.Playing) return;

    let moved = false;
    switch (event.key) {
      case 'ArrowUp':
        moved = game.move(Direction.Up);
        break;
      case 'ArrowDown':
        moved = game.move(Direction.Down);
        break;
      case 'ArrowLeft':
        moved = game.move(Direction.Left);
        break;
      case 'ArrowRight':
        moved = game.move(Direction.Right);
        break;
      default:
        return;
    }

    if (moved) {
      updateGameState();
    }
  }, [game, status, updateGameState]);

  // 重新开始游戏
  const restartGame = () => {
    game.restart();
    updateGameState();
  };

  // 添加键盘事件监听器
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // 初始化游戏状态
  useEffect(() => {
    updateGameState();
  }, [updateGameState]);

  // 获取数字块样式
  const getTileStyle = (value: number) => {
    const bgColor = TILE_COLORS[value] || '#3c3a32';
    const textColor = TEXT_COLORS[value] || '#f9f6f2';
    const textSize = TEXT_SIZES[value] || 'text-lg';
    
    return {
      backgroundColor: bgColor,
      color: textColor,
    };
  };

  return (
    <div className="game-container">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-4xl font-bold text-[#776e65]">2048</h1>
        <div className="flex gap-2">
          <div className="bg-[#bbada0] rounded-md py-2 px-4 text-center">
            <div className="text-xs text-white">SCORE</div>
            <div className="text-white font-bold">{score}</div>
          </div>
          <div className="bg-[#bbada0] rounded-md py-2 px-4 text-center">
            <div className="text-xs text-white">BEST</div>
            <div className="text-white font-bold">{bestScore}</div>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-[#776e65] mb-2">
          Join the numbers and get to the <strong>2048 tile!</strong>
        </p>
        <button 
          onClick={restartGame}
          className="bg-[#8f7a66] hover:bg-[#7c6957] text-white font-bold py-2 px-4 rounded-md transition-colors"
        >
          New Game
        </button>
      </div>

      {/* 游戏状态消息 */}
      {status === GameStatus.Won && (
        <div className="bg-[#edc22e] text-white text-center py-2 px-4 rounded-md mb-4 font-bold">
          You Win! Continue playing to reach higher tiles.
        </div>
      )}
      
      {status === GameStatus.Lost && (
        <div className="bg-red-500 text-white text-center py-2 px-4 rounded-md mb-4 font-bold">
          Game Over! No more moves available.
        </div>
      )}

      {/* 游戏网格 */}
      <div className="bg-[#bbada0] rounded-md p-4 relative">
        <div className="grid grid-cols-4 gap-4">
          {grid.flat().map((value, index) => (
            <div 
              key={index}
              className={`aspect-square rounded-md flex items-center justify-center font-bold
                ${value === 0 ? 'bg-[#cdc1b4]' : ''}`}
              style={value !== 0 ? getTileStyle(value) : {}}
            >
              {value !== 0 && (
                <span className={TEXT_SIZES[value] || 'text-lg'}>
                  {value}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 text-sm text-[#776e65]">
        <p><strong>How to play:</strong> Use your arrow keys to move the tiles. When two tiles with the same number touch, they merge into one!</p>
      </div>

      {/* 移动端控制按钮 */}
      <div className="grid grid-cols-3 gap-2 mt-6 md:hidden">
        <div></div>
        <button 
          onClick={() => { game.move(Direction.Up); updateGameState(); }}
          className="bg-[#8f7a66] text-white py-3 rounded-md font-bold"
        >
          ↑
        </button>
        <div></div>
        <button 
          onClick={() => { game.move(Direction.Left); updateGameState(); }}
          className="bg-[#8f7a66] text-white py-3 rounded-md font-bold"
        >
          ←
        </button>
        <button 
          onClick={() => { game.move(Direction.Down); updateGameState(); }}
          className="bg-[#8f7a66] text-white py-3 rounded-md font-bold"
        >
          ↓
        </button>
        <button 
          onClick={() => { game.move(Direction.Right); updateGameState(); }}
          className="bg-[#8f7a66] text-white py-3 rounded-md font-bold"
        >
          →
        </button>
      </div>
    </div>
  );
};

export default Game2048;