const { app, BrowserWindow, Menu, shell } = require("electron")
const path = require("path")

let mainWindow

function loadPage(file) {
  if (!mainWindow) return
  mainWindow.loadFile(path.join(__dirname, "renderer", file))
}

function createMenu() {
  const menuTemplate = [
    {
      label: "File",
      submenu: [
        {
          label: "Discover",
          accelerator: "Ctrl+1",
          click: () => loadPage("index.html"),
        },
        {
          label: "Favorites",
          accelerator: "Ctrl+2",
          click: () => loadPage("favorites.html"),
        },
        {
          label: "Meal Planner",
          accelerator: "Ctrl+3",
          click: () => loadPage("planner.html"),
        },
        {
          label: "Preferences",
          accelerator: "Ctrl+4",
          click: () => loadPage("preferences.html"),
        },
        { type: "separator" },
        { role: "quit" },
      ],
    },

    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forcereload" },
        { type: "separator" },

        { role: "resetzoom" },
        { role: "zoomin" },
        { role: "zoomout" },

        { type: "separator" },
        { role: "togglefullscreen" },

        { type: "separator" },
        {
          label: "Toggle Developer Tools",
          role: "toggledevtools", 
          accelerator: "Ctrl+Shift+I",
        },
      ],
    },

    {
      label: "Help",
      submenu: [
        {
          label: "TheMealDB API Docs",
          click: () => shell.openExternal("https://www.themealdb.com/api.php"),
        },
      ],
    },
  ]

  const menu = Menu.buildFromTemplate(menuTemplate)
  Menu.setApplicationMenu(menu)
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1000,
    minHeight: 600,
    title: "Meal Planner",
    backgroundColor: "#1a1a1a",
    show: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  })

  loadPage("index.html")

  mainWindow.once("ready-to-show", () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: "deny" }
  })

  mainWindow.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("file://")) {
      e.preventDefault()
      shell.openExternal(url)
    }
  })
}

app.whenReady().then(() => {
  createMenu()
  createWindow()

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMenu()
      createWindow()
    }
  })
})

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit()
})