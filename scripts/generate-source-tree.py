#!/usr/bin/env python3
"""
Generate Source Tree
Creates a JSON file with the project directory structure and line counts.

Usage:
  python scripts/generate-source-tree.py
"""

import os
import sys
import json
from pathlib import Path
from datetime import datetime

# Configuration
PROJECT_NAME = "Heisenberg"
OUTPUT_PATH = "src/data/source-tree.json"

EXCLUDE_DIRS = {
    'node_modules', '.git', '.venv', 'venv', '__pycache__',
    '.cache', 'dist', 'build', '.claude', '.idea', '.vscode'
}

EXCLUDE_FILES = {
    '.DS_Store', 'Thumbs.db', 'package-lock.json'
}

TEXT_EXTENSIONS = {
    '.js', '.ts', '.jsx', '.tsx', '.mjs',
    '.py', '.html', '.htm', '.css', '.scss',
    '.json', '.md', '.txt', '.sh', '.bash',
    '.yaml', '.yml', '.toml', '.ini', '.cfg',
    '.xml', '.svg', '.sql', '.env'
}

TEXT_FILES = {
    'Makefile', 'Dockerfile', 'CLAUDE.md', 'README', 'LICENSE',
    '.gitignore', '.editorconfig', '.prettierrc', '.eslintrc'
}


def count_lines(filepath):
    """Count lines in a text file."""
    try:
        with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
            return sum(1 for _ in f)
    except Exception:
        return 0


def get_file_info(filepath, relative_to):
    """Get file information including line count."""
    path = Path(filepath)
    ext = path.suffix.lower()

    info = {
        'name': path.name,
        'type': 'file',
        'path': str(path.relative_to(relative_to)),
        'extension': ext if ext else None,
        'size': path.stat().st_size
    }

    if ext in TEXT_EXTENSIONS or path.name in TEXT_FILES:
        info['lines'] = count_lines(filepath)

    return info


def should_exclude(name, exclude_patterns):
    """Check if a name matches any exclusion pattern."""
    if name in exclude_patterns:
        return True
    for pattern in exclude_patterns:
        if pattern.startswith('*') and name.endswith(pattern[1:]):
            return True
    return False


def build_tree(root_path, relative_to=None):
    """Build a tree structure of the directory."""
    root = Path(root_path)
    if relative_to is None:
        relative_to = root

    tree = {
        'name': root.name,
        'type': 'directory',
        'path': str(root.relative_to(relative_to)) if root != relative_to else '.',
        'children': []
    }

    try:
        entries = sorted(root.iterdir(), key=lambda x: (x.is_file(), x.name.lower()))
    except PermissionError:
        return tree

    for entry in entries:
        if should_exclude(entry.name, EXCLUDE_DIRS if entry.is_dir() else EXCLUDE_FILES):
            continue
        if entry.name.startswith('.') and entry.name not in TEXT_FILES:
            continue

        if entry.is_dir():
            subtree = build_tree(entry, relative_to)
            if subtree['children']:
                tree['children'].append(subtree)
        else:
            if not should_exclude(entry.name, EXCLUDE_FILES):
                file_info = get_file_info(entry, relative_to)
                tree['children'].append(file_info)

    return tree


def calculate_totals(tree):
    """Calculate total files, directories, and lines."""
    totals = {'files': 0, 'directories': 0, 'lines': 0, 'size': 0}

    def traverse(node):
        if node['type'] == 'directory':
            totals['directories'] += 1
            for child in node.get('children', []):
                traverse(child)
        else:
            totals['files'] += 1
            totals['lines'] += node.get('lines', 0)
            totals['size'] += node.get('size', 0)

    traverse(tree)
    totals['directories'] = max(0, totals['directories'] - 1)
    return totals


def main():
    project_root = Path(__file__).parent.parent.resolve()
    output_path = project_root / OUTPUT_PATH

    print(f"Scanning: {project_root}")
    tree = build_tree(project_root, project_root)
    totals = calculate_totals(tree)

    output = {
        'generated_at': datetime.now().isoformat(),
        'project_name': PROJECT_NAME,
        'root': str(project_root),
        'totals': totals,
        'tree': tree
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, 'w') as f:
        json.dump(output, f, indent=2)

    print(f"\nSource tree generated: {output_path}")
    print(f"  Files: {totals['files']}")
    print(f"  Directories: {totals['directories']}")
    print(f"  Total lines: {totals['lines']:,}")
    print(f"  Total size: {totals['size'] / 1024:.1f} KB")


if __name__ == '__main__':
    main()
