
const fs = require("fs");
const path = require("path");

const root = process.cwd();

const standalone = path.join(root, ".next", "standalone");

const staticSource = path.join(root, ".next", "static");
const staticDestination = path.join(standalone, ".next", "static");

const publicSource = path.join(root, "public");
const publicDestination = path.join(standalone, "public");

function copyDirectory(source, destination) {
    if (!fs.existsSync(source)) {
        console.log(`Skipping missing directory: ${source}`);
        return;
    }

    fs.cpSync(source, destination, {
        recursive: true,
        force: true,
    });

    console.log(`Copied: ${source} -> ${destination}`);
}

if (!fs.existsSync(path.join(standalone, "server.js"))) {
    throw new Error(
        "Next.js standalone server.js was not found. Run next build first."
    );
}

fs.mkdirSync(path.dirname(staticDestination), {
    recursive: true,
});

copyDirectory(staticSource, staticDestination);
copyDirectory(publicSource, publicDestination);

console.log("Thrive Sports production assets copied successfully.");
