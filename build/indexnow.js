const path = require('path');
const {URL} = require('url');
const {execSync} = require('child_process');
const fs = require('fs');

const {
    INDEX_NOW_KEY,
    URLS,
    SITE_URL,
    INDEX_NOW_ENGINES,
    ADDITIONAL_URLS,
    URLS_TXT_PATH
} = require('./constants');

/** IndexNow accepts at most 10,000 URLs per request. */
const INDEX_NOW_MAX_URLS = 10000;

function loadUrlList() {
    const urlsPath = path.resolve(__dirname, '..', URLS_TXT_PATH);
    if (fs.existsSync(urlsPath)) {
        const fromFile = fs.readFileSync(urlsPath, 'utf8')
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);
        if (fromFile.length > 0) {
            return [...new Set(fromFile)];
        }
    }
    return [...new Set(
        URLS.map(({url}) => url).concat(ADDITIONAL_URLS || [])
    )];
}

function chunk(list, size) {
    const out = [];
    for (let i = 0; i < list.length; i += size) {
        out.push(list.slice(i, i + size));
    }
    return out;
}

const indexNow = async (engine, urlList) => {
    console.log('🚀 Starting IndexNow submit...');

    const host = new URL(SITE_URL).hostname;
    const data = {
        host,
        key: INDEX_NOW_KEY,
        urlList
    };

    console.log()
    console.log('🌐 Target search engine:', engine);
    console.log(`📦 URLs: ${urlList.length}`);
    console.log('📦 Payload:', JSON.stringify(data, null, 2));

    const command = `curl --header "Content-Type: application/json; charset=utf-8" \
  --request POST \
  --data '${JSON.stringify(data)}' \
  https://${engine}/indexnow`;

    console.log('💻 Executing command:\n', command);

    try {
        execSync(command, {stdio: 'inherit'});
        console.log('✅ IndexNow request finished (see curl output above).');
    } catch (error) {
        console.error('❌ IndexNow request failed.');
        console.error('Error message:', error.message);
        if (error.stdout) console.error('STDOUT:', error.stdout.toString());
        if (error.stderr) console.error('STDERR:', error.stderr.toString());
        process.exitCode = 1;
    }
    console.log()
    console.log('-'.repeat(30))
    console.log()
};

const initKeyFile = () => {
    fs.writeFileSync(path.resolve(__dirname, '..', `${INDEX_NOW_KEY}.txt`), INDEX_NOW_KEY);
    console.log(`✅ Successfully initialized key file`);
    console.log(`📁 Output saved to: ${path.resolve(__dirname, '..', `${INDEX_NOW_KEY}.txt`)}`);
    console.log()
}

;(async () => {
    initKeyFile();

    const urlList = loadUrlList();
    if (urlList.length === 0) {
        console.error('❌ No URLs to submit. Run `npm run build` first so urls.txt exists.');
        process.exit(1);
    }

    const batches = chunk(urlList, INDEX_NOW_MAX_URLS);
    for (const engine of INDEX_NOW_ENGINES) {
        for (const batch of batches) {
            await indexNow(engine, batch);
        }
    }
})()
