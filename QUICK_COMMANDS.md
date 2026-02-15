# Quick Git Commands for Repository Setup

## One-Time Setup (First Upload)

```bash
# Navigate to your project folder
cd food-insecurity-eda

# Initialize git
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit: Food Insecurity EDA project

- Added comprehensive README with project overview
- Included Jupyter notebook with complete analysis
- Added dataset (CT Food Insecurity 2015)
- Created project documentation (PDF report)
- Setup proper Python project structure
- Added requirements.txt for dependencies
- Included .gitignore for Python projects
- Added MIT License
- Created contributing guidelines"

# Add your GitHub repository as remote
git remote add origin https://github.com/Reguvinay/Exploratory_Data-_Analyst.git

# Set main branch
git branch -M main

# Push to GitHub
git push -u origin main
```

---

## Future Updates (After Making Changes)

```bash
# Check what changed
git status

# Add all changes
git add .

# Commit with descriptive message
git commit -m "Your descriptive message here"

# Push to GitHub
git push origin main
```

---

## Useful Commands

```bash
# View commit history
git log --oneline

# Check remote repository
git remote -v

# Pull latest changes from GitHub
git pull origin main

# Create a new branch
git checkout -b feature-name

# Switch between branches
git checkout main
git checkout feature-name

# Merge branch into main
git checkout main
git merge feature-name
```

---

## If You Need to Force Push (Use Carefully!)

```bash
git push -f origin main
```

⚠️ **Warning**: Only use force push if you're sure! It overwrites the remote repository.

---

## GitHub Authentication

If prompted for credentials:
1. **Username**: Your GitHub username
2. **Password**: Use Personal Access Token (not your GitHub password)

### Generate Personal Access Token:
1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Select scopes: `repo` (all checkboxes)
4. Generate and copy token
5. Use token as password when pushing

---

## Troubleshooting

### Error: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/Reguvinay/Exploratory_Data-_Analyst.git
```

### Error: "failed to push some refs"
```bash
git pull origin main --allow-unrelated-histories
git push origin main
```

### Error: "Permission denied"
- Check you're logged into correct GitHub account
- Ensure you have write access to repository
- Use Personal Access Token for authentication
