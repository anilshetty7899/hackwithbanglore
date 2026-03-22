# CONTRIBUTING.md

## 🚀 Setup

1. **Clone the Main Repository**
   ```bash
   https://github.com/GauravKesh/hindsight_hackathon_backend.git
   cd hindsight_hackathon_backend
   ```

* ❌ **No fork required**
* ❌ **No upstream setup needed**

---

## 🌿 Branching Strategy

### ⚠️ Rules
* ❌ **Do NOT push to `main`**
* ❌ **Do NOT use `feat/<name>`**
* ✅ **Use your username as the branch name**

```bash
git checkout -b <your-username>
```

---

## 🧪 Local Compatibility Branch (MANDATORY)

1. **Create the local branch:**
   ```bash
   git checkout -b <your-username>-local
   ```
2. **Sync with latest `main`:**
   ```bash
   git checkout main
   git pull origin main
   ```
3. **Merge into local branch:**
   ```bash
   git checkout <your-username>-local
   git merge main
   ```
4. **Test and merge back:**
   ```bash
   git checkout <your-username>
   git merge <your-username>-local
   ```

> [!CAUTION]
> **Never** create a Pull Request (PR) from the `-local` branch.

---

## 🔄 Sync Before Push (MANDATORY)

Keep your branch up to date with the latest changes:

```bash
git checkout main
git pull origin main
git checkout <your-username>
git merge main
```

### 💾 Stash (Optional)
If you have uncommitted changes while switching branches:
```bash
git stash -u
git stash pop
```

---

## 💻 Workflow Summary

1.  **Create branch** (`<your-username>`)
2.  **Make changes**
3.  **Create local branch** (`-local`)
4.  **Merge latest main**
5.  **Test everything**
6.  **Merge back** to your username branch
7.  **Push & create PR**

---

## 📤 Push

```bash
git add .
git commit -m "feat: <message>"
git push origin <your-username>
```

---

## 🔀 Pull Request

* **Target:** `PR` → `main`
* **Include in Description:**
    * **What** changed
    * **Why** it changed

---

## 🧹 Commit Convention

| Prefix | Description |
| :--- | :--- |
| `feat:` | Add a new feature |
| `fix:` | Resolve a bug |
| `doc:` | Update documentation |

---

## ⚠️ Final Rules
* ❌ **No direct push to `main`.**
* ❌ **No PR from `-local` branches.**
* ✅ **Always sync with the latest `main`.**
* ✅ **Only push code that has been tested.**

Would you like me to generate a `README.md` template to go along with this guide?
