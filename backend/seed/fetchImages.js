/*
 * Downloads verified, freely usable product photography for the demo catalogue.
 * Every candidate is requested from the Unsplash CDN; only responses that return
 * HTTP 200 with an image content type and real bytes are saved. Nothing is
 * hot-linked at runtime and no unverified URL is written to the seed data.
 *
 * Usage: node seed/fetchImages.js
 */
const fs = require('fs');
const path = require('path');
const https = require('https');

const OUT_DIR = path.join(__dirname, '..', 'public', 'seed');
const MANIFEST = path.join(__dirname, 'image-manifest.json');
const LIMIT_PER_GROUP = 5;
const DELAY_MS = 450;

const GROUPS = {
  women: [
    'photo-1483985988355-763728e1935b',
    'photo-1469334031218-e382a71b716b',
    'photo-1487412720507-e7ab37603c6f',
    'photo-1509631179647-0177331693ae',
    'photo-1488426862026-3ee34a7d66df',
    'photo-1531123897727-8f129e1688ce',
    'photo-1525507119028-ed4c629a60a3',
    'photo-1550614000-4895a10e1bfd',
    'photo-1485230895905-ec40ba36b9bc',
    'photo-1548624149-f6e03eea4b1b',
    'photo-1520975954732-35dd22299614',
    'photo-1515372039744-b8f02a3ae446',
    'photo-1496217590455-aa63a8350eea',
    'photo-1515886657613-9f3515b0c78f',
    'photo-1496747611176-843222e1e57c',
  ],
  men: [
    'photo-1507003211169-0a1dd7228f2d',
    'photo-1500648767791-00dcc994a43e',
    'photo-1552374196-1ab2a1c593e8',
    'photo-1617137968427-85924c800a22',
    'photo-1602810318383-e386cc2a3ccf',
    'photo-1620012253295-c15cc3e65df4',
    'photo-1596755094514-f87e34085b2c',
    'photo-1618354691373-d851c5c3a990',
    'photo-1610652492500-ded49ceeb378',
    'photo-1603252109303-2751441dd157',
    'photo-1598033129183-c4f50c736f10',
    'photo-1488161628813-04466f872be2',
    'photo-1492562080023-ab3db95bfbce',
    'photo-1516826957135-700dedea698c',
    'photo-1506794778202-cad84cf45f1d',
    'photo-1539571696357-5a69c17a67c6',
    'photo-1560250097-0b93528c311a',
    'photo-1618886614638-80e3c103d31a',
  ],
  kids: [
    'photo-1519238263530-99bdd11df2ea',
    'photo-1471286174890-9c112ffca5b4',
    'photo-1476234251651-f353703a034d',
    'photo-1556905055-8f358a7a47b2',
    'photo-1503454537195-1dcabb73ffb9',
    'photo-1518831959646-742c3a14ebf7',
    'photo-1526634332515-d56c5fd16991',
    'photo-1545558014-8692077e9b5c',
    'photo-1596870230751-ebdfce98ec42',
    'photo-1543342384-1f1350e27861',
    'photo-1607453998774-d533f65dac99',
    'photo-1596461404969-9ae70f2830c1',
    'photo-1514090458221-65bb69cf63e6',
    'photo-1503919545889-aef636e10ad4',
  ],
  baby: [
    'photo-1519689680058-324335c77eba',
    'photo-1522771930-78848d9293e8',
    'photo-1519238263530-99bdd11df2ea',
    'photo-1544126592-807ade215a0b',
    'photo-1555252333-9f8e92e65df9',
    'photo-1515488042361-ee00e0ddd4e4',
    'photo-1544928147-79a2dbc1f389',
    'photo-1516627145497-ae6968895b74',
    'photo-1591081472008-2b7b6d6c7e3b',
    'photo-1503919545889-aef636e10ad4',
  ],
  teens: [
    'photo-1523398002811-999ca8dec234',
    'photo-1556821840-3a63f95609a7',
    'photo-1578681994506-b8f463449011',
    'photo-1509942774463-acf339cf87d5',
    'photo-1523381294911-8d3cead13475',
    'photo-1576566588028-4147f3842f27',
    'photo-1620799140408-edc6dcb6d633',
    'photo-1618354691229-88d47f285158',
    'photo-1529374255404-311a2a4f1fd9',
    'photo-1512436991641-6745cdb1723f',
    'photo-1551232864-3f0890e580d9',
    'photo-1529139574466-a303027c1d8b',
  ],
  traditional: [
    'photo-1610030469983-98e550d6193c',
    'photo-1583391733956-3750e0ff4e8b',
    'photo-1617627143750-d86bc21e42bb',
    'photo-1609743522653-52354461eb27',
    'photo-1621184455862-c163dfb30e0f',
    'photo-1614252369475-531eba835eb1',
    'photo-1610189020381-d7e6ae5bd7a8',
    'photo-1594736797933-d0501ba2fe65',
    'photo-1597983073493-88cd35cf93b0',
    'photo-1585487000160-6ebcfceb0d03',
  ],
  family: [
    'photo-1511895426328-dc8714191300',
    'photo-1609220136736-443140cffec6',
    'photo-1542037104857-ffbb0b9155fb',
    'photo-1475503572774-15a45e5d60b9',
    'photo-1529333166437-7750a6dd5a70',
    'photo-1591604466107-ec97de577aff',
    'photo-1516575334481-f85287c2c82d',
    'photo-1523464862212-d6631d073194',
  ],
  winter: [
    'photo-1544022613-e87ca75a784a',
    'photo-1520903920243-00d872a2d1c9',
    'photo-1601924994987-69e26d50dc26',
    'photo-1548126032-079a0fb0099d',
    'photo-1516762689617-e1cffcef479d',
    'photo-1551028719-00167b16eac5',
    'photo-1544923246-77307dd654cb',
  ],
  accessories: [
    'photo-1542291026-7eec264c27ff',
    'photo-1548036328-c9fa89d128fa',
    'photo-1523170335258-f5ed11844a49',
    'photo-1575032617751-6ddec2089882',
    'photo-1553062407-98eeb64c6a62',
    'photo-1590874103328-eac38a683ce7',
    'photo-1511499767150-a48a237f0083',
    'photo-1524805444758-089113d48a6d',
    'photo-1611085583191-a3b181a88401',
  ],
  store: [
    'photo-1441986300917-64674bd600d8',
    'photo-1434389677669-e08b4cac3105',
    'photo-1567401893414-76b7b1e5a7a5',
    'photo-1555529669-e69e7aa0ba9a',
    'photo-1567958451986-2de427a4a0be',
    'photo-1489987707025-afc232f7ea0f',
    'photo-1528698827591-e19ccd7bc23d',
  ],
  unisex: [
    'photo-1523381210434-271e8be1f52b',
    'photo-1521572163474-6864f9cf17ab',
    'photo-1503341504253-dff4815485f1',
    'photo-1558769132-cb1aea458c5e',
    'photo-1485968579580-b6d095142e6e',
    'photo-1539109136881-3be0616acf4b',
    'photo-1445205170230-053b83016050',
  ],
  seniors: [
    'photo-1581579438747-1dc8d17bbce4',
    'photo-1559234938-b60fff04894d',
    'photo-1544723795-3fb6469f5b39',
    'photo-1566616213894-2d4e1baee5d8',
    'photo-1590650153855-d9e808231d41',
  ],
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function request(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36',
          Accept: 'image/jpeg,image/*;q=0.8',
          Referer: 'https://unsplash.com/',
        },
        timeout: 30000,
      },
      (res) => {
        if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location && redirects < 5) {
          res.resume();
          return resolve(request(new URL(res.headers.location, url).toString(), redirects + 1));
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`HTTP ${res.statusCode}`));
        }
        const type = res.headers['content-type'] || '';
        if (!type.startsWith('image/')) {
          res.resume();
          return reject(new Error(`Unexpected content type ${type}`));
        }
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => resolve(Buffer.concat(chunks)));
        res.on('error', reject);
      }
    );
    req.on('timeout', () => req.destroy(new Error('Timeout')));
    req.on('error', reject);
  });
}

async function downloadPhoto(id, retries = 2) {
  const url = `https://images.unsplash.com/${id}?fm=jpg&fit=max&w=1200&q=72`;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const buffer = await request(url);
      if (buffer.length < 15000) throw new Error(`File too small (${buffer.length} bytes)`);
      return { buffer, source: url };
    } catch (error) {
      if (attempt === retries) throw error;
      await sleep(1200 * (attempt + 1));
    }
  }
  return null;
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const manifest = { generatedAt: new Date().toISOString(), license: 'Unsplash License (free to use)', groups: {} };
  let total = 0;

  for (const [group, ids] of Object.entries(GROUPS)) {
    manifest.groups[group] = [];
    let accepted = 0;
    for (const id of ids) {
      if (accepted >= LIMIT_PER_GROUP) break;
      const filename = `${group}-${accepted + 1}.jpg`;
      const filePath = path.join(OUT_DIR, filename);
      try {
        if (fs.existsSync(filePath) && fs.statSync(filePath).size > 15000) {
          const existing = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
          const known = existing.groups?.[group]?.find((entry) => entry.file === filename);
          manifest.groups[group].push({ file: filename, source: known?.source || null, cached: true });
          accepted += 1;
          total += 1;
          continue;
        }
        const result = await downloadPhoto(id);
        fs.writeFileSync(filePath, result.buffer);
        manifest.groups[group].push({ file: filename, source: result.source, bytes: result.buffer.length });
        accepted += 1;
        total += 1;
        console.log(`  ok  ${group}/${filename} (${Math.round(result.buffer.length / 1024)} KB)`);
      } catch (error) {
        console.log(`  skip ${group}/${id}: ${error.message}`);
      }
      await sleep(DELAY_MS);
    }
    console.log(`${group}: ${accepted} image(s)`);
  }

  const heroGroup = manifest.groups.store?.length ? 'store' : 'women';
  manifest.hero = manifest.groups[heroGroup]?.[0]?.file || null;
  manifest.total = total;
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
  console.log(`\nSaved ${total} verified images to ${OUT_DIR}`);
  console.log(`Manifest: ${MANIFEST}`);
}

main().catch((error) => {
  console.error('Image download failed:', error);
  process.exit(1);
});
