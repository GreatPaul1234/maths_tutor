// 8800 becomes 8,800 so long numbers are easier to read
export const pretty = (line) => line.replace(/(?<![\d.,])\d{4,}(?![\d,])/g, (n) => Number(n).toLocaleString('en-NG')).replace(/(?<=\s)-(?=\s)/g, '−')
