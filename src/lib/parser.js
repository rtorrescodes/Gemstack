module.exports = {
    parse: (argv) => {
        let command = argv[2] || 'help';
        if (command.startsWith('-')) command = 'help';

        const args = [];
        const flags = { dryRun: false, yes: false, force: false, help: false, target: process.cwd() };

        const path = require('path');
        for (let i = 2; i < argv.length; i++) {
            const arg = argv[i];
            if (arg === '--dry-run') flags.dryRun = true;
            else if (arg === '--inspect') flags.inspect = true;
            else if (arg === '--yes') flags.yes = true;
            else if (arg === '--force') flags.force = true;
            else if (arg === '--update') flags.update = true;
            else if (arg === '--list-presets') flags.listPresets = true;
            else if (arg === '--help' || arg === '-h') flags.help = true;
            else if (arg === '--preset' && i + 1 < argv.length) {
                const presetName = argv[++i];
                if (!presetName || presetName.trim() === '') {
                    throw new Error('--preset cannot be empty');
                }
                flags.preset = presetName.trim();
            }
            else if (arg === '--sha256' && i + 1 < argv.length) {
                flags.sha256 = argv[++i];
            }
            else if (arg === '--allowed-sources' && i + 1 < argv.length) {
                flags.allowedSources = argv[++i].split(',').map(s => s.trim());
            }
            else if (arg === '--target' && i + 1 < argv.length) {
                const targetPath = argv[++i];
                if (!targetPath || targetPath.trim() === '') {
                    throw new Error('--target cannot be empty');
                }
                flags.target = path.resolve(targetPath);
            }
            else if (i > 2 && !arg.startsWith('--')) args.push(arg);
        }
        return { command, args, flags };
    }
};
