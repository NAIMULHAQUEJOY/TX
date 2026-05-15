const puppeteer = require('puppeteer');

const generatePDF = async (html, path) => {

  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  await page.setContent(html);

  await page.pdf({
    path,
    format: 'A4'
  });

  await browser.close();

  return path;
};

module.exports = { generatePDF };