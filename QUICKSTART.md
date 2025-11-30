# CodeSync Live - Quick Start Guide

Get CodeSync Live running in minutes!

## ⚡ 30-Second Setup

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open your browser to http://localhost:3000
# 🎉 Done!
```

That's it! The application is now running.

## 🎯 What You Get

✅ Real-time collaborative code editor
✅ Multi-language code execution
✅ AI code assistant
✅ Version control & snapshots
✅ Real-time chat
✅ Session management
✅ User presence indicators

## 📝 First Steps

1. **Click ⚙️ Settings** - Enter your name and create a session
2. **Write Code** - Use the editor (select language from dropdown)
3. **Click ▶ Execute** - Run your code and see results
4. **Use 💬 Chat** - Send messages to collaborators
5. **Use 🤖 AI** - Get code suggestions and reviews

## 🌐 Create a Session

1. Click **⚙️ Settings** button
2. Enter your name
3. Choose Public or Private (add password if private)
4. Click **Create Session**
5. Share the session URL with friends!

## 💻 Supported Languages

- JavaScript ⚡
- Python 🐍
- TypeScript 📘
- C++ ⚙️
- C ©️
- Java ☕
- Rust 🦀
- Go 🐹

## 🚀 Deployment

### Vercel (Easiest)
```bash
npm i -g vercel
vercel
```
Then follow the prompts. App deployed in seconds!

### Docker
```bash
docker-compose up -d
# Visit http://localhost:3000
```

### Traditional Server
```bash
npm run build
npm start
```

## 📚 Documentation

- **README.md** - Full feature documentation
- **API.md** - API endpoints and examples
- **DEPLOYMENT.md** - Detailed deployment guide
- **SUBMISSION.md** - Project overview

## 🛠️ Development

### Build for production
```bash
npm run build
```

### Lint code
```bash
npm run lint
```

### View bundle size
```bash
npm run build -- --analyze
```

## 🔧 Configuration

### Optional: Setup OpenAI API
Create `.env.local`:
```
NEXT_PUBLIC_OPENAI_API_KEY=your_key_here
```

Get your key at https://platform.openai.com/api-keys

Without this key, AI features use demo responses.

## 📞 Troubleshooting

### Port 3000 already in use?
```bash
# Use different port
npm run dev -- -p 3001
```

### npm install fails?
```bash
# Clear cache and retry
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Monaco Editor not loading?
Refresh the page - it may take a moment to load.

## 🎨 Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+S` | Manual save (creates snapshot) |
| `Ctrl+/` | Toggle comment |
| `Ctrl+Space` | Code suggestions |
| `Shift+Enter` | New line in chat |
| `Tab` | Indent code |

## 📊 Performance Tips

1. **For large files**: Keep code under 10,000 lines
2. **For many collaborators**: Limit to 10 users per session
3. **For AI features**: Ensure snippets are < 500 lines
4. **For execution**: Code should complete within 10 seconds

## 🔐 Security Notes

- Code executes in a sandbox - no network access
- Sessions are stored locally by default
- Optional password protection available
- Rate limit: 100 executions/hour per session

## 🤝 Collaboration

### Sharing Sessions
1. Create a session (⚙️ Settings)
2. Click 📤 Share button
3. Copy the URL
4. Send to collaborators

### Real-time Features
- See who's typing with 💬 indicators
- Watch user cursors in real-time
- Collaborate on same code instantly
- Chat with code snippets

## 🎓 Example Use Cases

### 1. Technical Interviews
```
1. Create session
2. Share URL with candidate
3. Watch them code in real-time
4. Execute and discuss output
```

### 2. Pair Programming
```
1. Create session
2. Invite team member
3. Take turns editing
4. Version control tracks changes
```

### 3. Teaching
```
1. Create session
2. Share with students
3. Live demo code
4. Students can try themselves
```

### 4. Code Reviews
```
1. Share code session
2. Use AI review feature
3. Discuss in chat
4. Track changes with snapshots
```

## 📈 Next Steps

After getting comfortable:
1. Explore AI features (💡 Suggest, 📋 Review)
2. Try version control (📸 Snapshots)
3. Experiment with different languages
4. Deploy to the cloud (Vercel/Docker)

## 💡 Pro Tips

- **Auto-save**: Every 60 seconds automatically
- **Snapshots**: Click "Create Checkpoint" to save milestones
- **Diffs**: Compare versions side-by-side
- **AI Assistant**: Wait 2 seconds of inactivity for auto-suggestions
- **Chat**: Share code snippets directly in chat

## 🆘 Need Help?

1. **Documentation**: See README.md
2. **API Questions**: Check API.md
3. **Deployment**: See DEPLOYMENT.md
4. **Code Examples**: Check existing components in `src/components/`

## 📦 What's Inside

```
CodeSync Live
├── Editor - Monaco with syntax highlighting
├── Execution - Run JavaScript, Python, C++, etc.
├── Chat - Real-time messaging
├── AI - Code suggestions & review
├── Version Control - Snapshots & diffs
└── Sessions - Collaboration management
```

## 🎉 You're All Set!

Your collaborative coding platform is ready to use.

Start by:
1. Running `npm run dev`
2. Opening http://localhost:3000
3. Creating a session
4. Writing some code
5. Inviting collaborators!

Happy coding! 💻✨

---

**Questions?** Check the documentation files or review the code comments.
