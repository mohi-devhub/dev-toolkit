# Git Branch Visualizer

Transform Git history into beautiful ASCII graphs. Visualize branches, merges, and commit relationships with elegance.

## Features

- 🎨 Multiple visualization themes
  - Classic: Traditional git-log style
  - Rounded: Softer look with rounded corners
  - Unicode: Rich Unicode box characters
  - Minimal: Simple ASCII characters

- 🌈 Color-coded branches
  - Main branch: Blue
  - Feature branches: Yellow
  - Merge commits: Magenta
  - Detached/orphan: Gray

- ⚙️ Customization options
  - Toggle colors on/off
  - Switch between themes
  - Compact/expanded view
  - Sort by time or branch name

## Usage

1. Paste your Git history JSON in the input area
2. Choose your preferred theme
3. Toggle colors and other options
4. View the generated ASCII visualization

### Input JSON Format

The tool expects Git history in the following JSON format:

```json
{
  "commits": [
    {
      "id": "commit-hash",
      "message": "commit message",
      "branch": "branch-name",
      "parents": ["parent-commit-hash"]
    }
  ]
}
```

Example:
```json
{
  "commits": [
    {
      "id": "a1b2c3",
      "message": "Initial commit",
      "branch": "main",
      "parents": []
    },
    {
      "id": "d4e5f6",
      "message": "Add feature A",
      "branch": "feature-A",
      "parents": ["a1b2c3"]
    },
    {
      "id": "g7h8i9",
      "message": "Merge feature A",
      "branch": "main",
      "parents": ["a1b2c3", "d4e5f6"]
    }
  ]
}
```

## Theme Examples

### Classic Theme
```
╭─● a1b2c3 (main)        Initial commit
│
│   ╭─● d4e5f6 (feature-A)  Add feature A
│   │
╰───┤
    ● g7h8i9 (main)         Merge feature A
```

### Rounded Theme
```
╭─○ a1b2c3 (main)        Initial commit
│
│   ╭─○ d4e5f6 (feature-A)  Add feature A
│   │
╰───┤
    ○ g7h8i9 (main)         Merge feature A
```

### Unicode Theme
```
┏━◆ a1b2c3 (main)        Initial commit
┃
┃   ┏━◆ d4e5f6 (feature-A)  Add feature A
┃   ┃
┗━━━┫
    ◆ g7h8i9 (main)         Merge feature A
```

### Minimal Theme
```
+-* a1b2c3 (main)        Initial commit
|
|   +-* d4e5f6 (feature-A)  Add feature A
|   |
+---+
    * g7h8i9 (main)         Merge feature A
```

## Performance

- Optimized for repositories with hundreds of commits
- Efficient branch position calculation
- Smart merge connection routing
- Responsive even with complex branch structures

## Browser Support

- Works in all modern browsers
- Requires monospace font support
- ANSI color codes support for colored output

## Tips

1. Use compact mode for large histories
2. Enable colors for better branch identification
3. Try different themes for various visual styles
4. Sort by branch name for better organization

## Contributing

Feel free to contribute by:
- Suggesting new themes
- Adding new features
- Improving visualization algorithms
- Reporting bugs
- Enhancing documentation

## License

This tool is part of DevToolkit and is licensed under the same terms as the main project.