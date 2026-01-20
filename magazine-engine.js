/**
 * MAGAZINE-ENGINE.JS - Versión Final Corregida (Restauración de Contenido)
 */

const fs = require('fs-extra');
const path = require('path');
const cheerio = require('cheerio');
const { execSync } = require('child_process');

const PROYECTO_ROOT = path.join(__dirname, '..');
const CONFIG_FILE = path.join(__dirname, 'config-revista.json');

if (!fs.existsSync(CONFIG_FILE)) {
    console.error(`\n❌ ERROR: No se encontró '${CONFIG_FILE}'`);
    process.exit(1);
}

const userConfig = fs.readJsonSync(CONFIG_FILE);

const TRADUCCIONES = {
    "Enero": { full: "January", short: "Jan" }, "Febrero": { full: "February", short: "Feb" },
    "Marzo": { full: "March", short: "Mar" }, "Abril": { full: "April", short: "Apr" },
    "Mayo": { full: "May", short: "May" }, "Junio": { full: "June", short: "Jun" },
    "Julio": { full: "July", short: "Jul" }, "Agosto": { full: "August", short: "Aug" },
    "Septiembre": { full: "September", short: "Sep" }, "Octubre": { full: "October", short: "Oct" },
    "Noviembre": { full: "November", short: "Nov" }, "Diciembre": { full: "December", short: "Dec" }
};

const ENGINE = {
    MES_ES: userConfig.mes,
    MES_EN: TRADUCCIONES[userConfig.mes] || { full: userConfig.mes, short: userConfig.mes.substring(0,3) },
    ANYO: userConfig.anyo,
    PATH_BUILD: path.join(PROYECTO_ROOT, '_build/blog'),
    PATH_SALIDA: path.join(__dirname, 'revistasPDF'),
    ARCHIVO_TEMPORAL: path.join(PROYECTO_ROOT, 'compilacion_revista.html'),
    CSS_RELATIVO: '_revista/estilos-revista.css',
    PORTADA_HTML: path.join(__dirname, 'portada.html')
};

function extraerInfoFecha(html) {
    const $ = cheerio.load(html);
    const metaText = $('p.meta').text().trim();
    const regex = new RegExp(`(${ENGINE.MES_EN.full}|${ENGINE.MES_EN.short})\\s+\\d{1,2},\\s+${ENGINE.ANYO}`, 'i');
    if (!regex.test(metaText)) return null;
    const matchDia = metaText.match(/\d{1,2}/);
    return { dia: matchDia ? parseInt(matchDia[0]) : 0 };
}

function procesarArticulo(html, postSlug) {
    const $ = cheerio.load(html);
    const $article = $('article.blog-post-full');
    if ($article.length === 0) return null;

    const tituloReal = $article.find('h1').first().text().trim() || postSlug;

    $article.find('script, iframe, .ads, .social-share, .comments').remove();

    const rutaCarpetaPost = path.join(ENGINE.PATH_BUILD, postSlug);
    if (fs.existsSync(rutaCarpetaPost)) {
        const archivos = fs.readdirSync(rutaCarpetaPost);
        const png = archivos.find(f => f.toLowerCase().endsWith('.png') && !f.includes('-small') && !f.includes('-sidebarthumb'));
        if (png) {
            const $img = $article.find('img').first();
            $img.removeAttr('onerror').removeAttr('srcset').removeAttr('sizes');
            $img.attr('src', `_build/blog/${postSlug}/${png}`);
            $img.css('max-width', '100%').css('height', 'auto').css('display', 'block');
        }
    }
    return {
        titulo: tituloReal,
        html: $article.html()
    };
}

async function ejecutarMotor() {
    console.log(`\n--- 🚀 GENERADOR DE REVISTA v3 ---`);
    try {
        const carpetas = await fs.readdir(ENGINE.PATH_BUILD);
        const articulos = [];

        for (const slug of carpetas) {
            const r = path.join(ENGINE.PATH_BUILD, slug, 'index.html');
            if (fs.existsSync(r)) {
                const html = await fs.readFile(r, 'utf-8');
                const f = extraerInfoFecha(html);
                if (f) {
                    const res = procesarArticulo(html, slug);
                    if (res) {
                        articulos.push({ 
                            titulo: res.titulo, 
                            contenido: res.html, 
                            dia: f.dia 
                        });
                    }
                }
            }
        }

        if (articulos.length === 0) throw new Error(`No hay artículos.`);
        articulos.sort((a, b) => a.dia - b.dia);

        let html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><link rel="stylesheet" href="${ENGINE.CSS_RELATIVO}"></head><body>`;
        
        if (fs.existsSync(ENGINE.PORTADA_HTML)) {
            let p = await fs.readFile(ENGINE.PORTADA_HTML, 'utf-8');
            p = p.replace('../static/', '_build/static/').replace('{{MES}}', ENGINE.MES_ES).replace('{{ANYO}}', ENGINE.ANYO);
            html += `<section class="page-break cover-page">${p}</section>`;
        }

        // GENERACIÓN DEL ÍNDICE
        html += `<section class="page-break toc-page">`;
        html += `<h1>Edición ${ENGINE.MES_ES} ${ENGINE.ANYO}</h1>`;
        html += `<div class="toc-subtitle">Índice</div>`;
        html += `<ul>`;
        articulos.forEach((a, i) => {
            html += `<li><a href="#art-${i}">${a.titulo}</a></li>`;
        });
        html += `</ul></section>`;

    
        articulos.forEach((a, i) => {
            html += `<article id="art-${i}" class="page-break magazine-entry">${a.contenido}</article>`;
        });
        html += `</div>`; 

        html += `</body></html>`;
        
        await fs.writeFile(ENGINE.ARCHIVO_TEMPORAL, html);

        const nombrePdf = `${ENGINE.MES_ES.toLowerCase()}-${ENGINE.ANYO}.pdf`;
        const rutaPdf = path.join(ENGINE.PATH_SALIDA, nombrePdf);

        console.log(`⚙️  Construyendo ${nombrePdf}...`);
        execSync(`vivliostyle build ${ENGINE.ARCHIVO_TEMPORAL} -o ${rutaPdf}`, { stdio: 'inherit', cwd: PROYECTO_ROOT });
        
        await fs.remove(ENGINE.ARCHIVO_TEMPORAL);
        console.log(`\n✅ COMPLETADO: revistasPDF/${nombrePdf}\n`);

    } catch (e) { console.error(`\n❌ ERROR: ${e.message}`); }
}
ejecutarMotor();
