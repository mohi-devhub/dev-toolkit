document.addEventListener('DOMContentLoaded', function() {
    // Constants for themes
    const THEMES = {
        classic: {
            vertical: '│',
            horizontal: '─',
            topRight: '╭',
            bottomRight: '╰',
            node: '●',
            cross: '┤',
        },
        rounded: {
            vertical: '│',
            horizontal: '─',
            topRight: '╭',
            bottomRight: '╰',
            node: '○',
            cross: '┤',
        },
        unicode: {
            vertical: '┃',
            horizontal: '━',
            topRight: '┏',
            bottomRight: '┗',
            node: '◆',
            cross: '┫',
        },
        minimal: {
            vertical: '|',
            horizontal: '-',
            topRight: '+',
            bottomRight: '+',
            node: '*',
            cross: '+',
        }
    };

    const COLORS = {
        main: '\x1b[1;34m',    // Blue
        feature: '\x1b[1;33m',  // Yellow
        merge: '\x1b[1;35m',   // Magenta
        detached: '\x1b[1;90m', // Gray
        reset: '\x1b[0m'
    };

    // DOM Elements
    const jsonInput = document.getElementById('jsonInput');
    const visualization = document.getElementById('visualization');
    const errorMessage = document.getElementById('errorMessage');
    const themeSelect = document.getElementById('themeSelect');
    const colorToggle = document.getElementById('colorToggle');
    const sortSelect = document.getElementById('sortSelect');
    const compactMode = document.getElementById('compactMode');
    const loadSample = document.getElementById('loadSample');

    // Sample data
    const sampleData = {
        commits: [
            { id: 'a1b2c3', message: 'Initial commit', branch: 'main', parents: [] },
            { id: 'd4e5f6', message: 'Add feature A', branch: 'feature-A', parents: ['a1b2c3'] },
            { id: 'g7h8i9', message: 'Update feature A', branch: 'feature-A', parents: ['d4e5f6'] },
            { id: 'j0k1l2', message: 'Merge feature A', branch: 'main', parents: ['a1b2c3', 'g7h8i9'] }
        ]
    };

    // Event Listeners
    jsonInput.addEventListener('input', updateVisualization);
    themeSelect.addEventListener('change', updateVisualization);
    colorToggle.addEventListener('change', updateVisualization);
    sortSelect.addEventListener('change', updateVisualization);
    compactMode.addEventListener('change', updateVisualization);
    loadSample.addEventListener('click', loadSampleData);

    function loadSampleData() {
        jsonInput.value = JSON.stringify(sampleData, null, 2);
        updateVisualization();
    }

    function parseInput() {
        try {
            const input = JSON.parse(jsonInput.value);
            errorMessage.textContent = '';
            return input;
        } catch (e) {
            errorMessage.textContent = 'Invalid JSON format';
            return null;
        }
    }

    function calculateBranchPositions(commits) {
        const branchPositions = new Map();
        const usedPositions = new Set();
        let position = 0;

        // Sort branches by creation time if needed
        if (sortSelect.value === 'branch') {
            const branches = new Set(commits.map(c => c.branch));
            [...branches].forEach(branch => {
                if (!branchPositions.has(branch)) {
                    while (usedPositions.has(position)) position++;
                    branchPositions.set(branch, position);
                    usedPositions.add(position);
                }
            });
        } else {
            // Sort by time (commit order)
            commits.forEach(commit => {
                if (!branchPositions.has(commit.branch)) {
                    while (usedPositions.has(position)) position++;
                    branchPositions.set(commit.branch, position);
                    usedPositions.add(position);
                }
            });
        }

        return branchPositions;
    }

    function createVisualization(data) {
        const theme = THEMES[themeSelect.value];
        const useColors = colorToggle.checked;
        const isCompact = compactMode.checked;
        
        const commits = data.commits;
        const branchPositions = calculateBranchPositions(commits);
        const maxPosition = Math.max(...branchPositions.values());
        
        let result = '';
        let lastCommit = null;

        commits.forEach((commit, index) => {
            const pos = branchPositions.get(commit.branch);
            const line = Array(maxPosition + 1).fill(' ');
            
            // Draw branch lines
            branchPositions.forEach((branchPos, branch) => {
                if (isActive(branch, commit, commits)) {
                    line[branchPos] = theme.vertical;
                }
            });

            // Draw merge connections
            if (commit.parents.length > 1) {
                const parentPositions = commit.parents.map(parentId => {
                    const parentCommit = commits.find(c => c.id === parentId);
                    return branchPositions.get(parentCommit.branch);
                });

                const minPos = Math.min(...parentPositions);
                const maxPos = Math.max(...parentPositions);

                for (let i = minPos; i <= maxPos; i++) {
                    if (i === pos) continue;
                    line[i] = theme.horizontal;
                }

                // Add corner characters
                if (minPos < pos) line[minPos] = theme.bottomRight;
                if (maxPos > pos) line[maxPos] = theme.topRight;
            }

            // Add commit node
            line[pos] = theme.node;

            // Add commit info
            const commitInfo = ` ${commit.id.slice(0, 7)} (${commit.branch}) ${commit.message}`;
            
            // Apply colors if enabled
            let output = line.join('');
            if (useColors) {
                const color = getCommitColor(commit);
                output = color + output + COLORS.reset;
            }

            result += output + commitInfo + '\n';
            if (!isCompact) result += '\n';
            
            lastCommit = commit;
        });

        return result;
    }

    function isActive(branch, currentCommit, commits) {
        const currentIndex = commits.indexOf(currentCommit);
        const lastBranchCommit = [...commits].reverse()
            .find(c => c.branch === branch && commits.indexOf(c) <= currentIndex);
        
        return lastBranchCommit && !isFullyMerged(branch, currentIndex, commits);
    }

    function isFullyMerged(branch, upToIndex, commits) {
        const relevantCommits = commits.slice(0, upToIndex + 1);
        const branchCommits = relevantCommits.filter(c => c.branch === branch);
        
        if (branchCommits.length === 0) return true;
        
        const lastBranchCommit = branchCommits[branchCommits.length - 1];
        return commits.some(c => 
            c.parents.includes(lastBranchCommit.id) && c.branch !== branch
        );
    }

    function getCommitColor(commit) {
        if (commit.parents.length > 1) return COLORS.merge;
        if (commit.branch === 'main') return COLORS.main;
        if (!commit.branch) return COLORS.detached;
        return COLORS.feature;
    }

    function updateVisualization() {
        const data = parseInput();
        if (data) {
            try {
                const result = createVisualization(data);
                visualization.textContent = result;
                errorMessage.textContent = '';
            } catch (e) {
                errorMessage.textContent = 'Error creating visualization: ' + e.message;
            }
        }
    }

    // Initialize with sample data
    loadSampleData();
});