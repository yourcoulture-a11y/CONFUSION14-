-- Salva questo Script come plugin locale da Roblox Studio.
local HttpService = game:GetService("HttpService")
local Selection = game:GetService("Selection")
local ScriptEditorService = game:GetService("ScriptEditorService")
local toolbar = plugin:CreateToolbar("ROB")
local toggle = toolbar:CreateButton("ROB", "Apri assistente ROB locale", "")
local info = DockWidgetPluginGuiInfo.new(Enum.InitialDockState.Right, false, false, 340, 420, 260, 260)
local widget = plugin:CreateDockWidgetPluginGui("C14RobLocal", info)
widget.Title = "ROB"
local frame = Instance.new("Frame")
frame.Size = UDim2.fromScale(1,1)
frame.Parent = widget
local layout = Instance.new("UIListLayout")
layout.Padding = UDim.new(0,8)
layout.Parent = frame
local function field(class, text, height)
    local obj = Instance.new(class)
    obj.Size = UDim2.new(1,-12,0,height)
    obj.Text = text
    obj.Parent = frame
    return obj
end
local token = field("TextBox", "", 34)
token.PlaceholderText = "Token del ponte locale"
local question = field("TextBox", "", 40)
question.PlaceholderText = "Es. spiega i tipi Luau"
local check = field("TextButton", "Analizza script selezionato", 36)
local ask = field("TextButton", "Chiedi a ROB", 36)
local result = field("TextLabel", "Avvia il ponte locale e seleziona uno script.", 210)
result.TextWrapped = true
result.TextYAlignment = Enum.TextYAlignment.Top
local function send(q)
    local selected = Selection:Get()[1]
    if not selected or not selected:IsA("LuaSourceContainer") then
        result.Text = "Seleziona uno Script, LocalScript o ModuleScript in Explorer."
        return
    end
    if token.Text == "" then result.Text = "Inserisci il token mostrato dal ponte."; return end
    local ok, response = pcall(function()
        local source = ScriptEditorService:GetEditorSource(selected)
        return HttpService:RequestAsync({
            Url="http://127.0.0.1:38741/analyze", Method="POST",
            Headers={["Content-Type"]="application/json", ["X-ROB-Token"]=token.Text},
            Body=HttpService:JSONEncode({source=source, question=q})
        })
    end)
    if not ok or not response.Success then
        result.Text = "Connessione non riuscita. Controlla ponte, token e permesso HTTP del plugin."
        return
    end
    local decodedOk, data = pcall(function() return HttpService:JSONDecode(response.Body) end)
    if not decodedOk then result.Text = "Risposta non valida."; return end
    local lines = {data.reply or ""}
    for _, diagnostic in ipairs(data.diagnostics or {}) do table.insert(lines, diagnostic) end
    if #(data.diagnostics or {}) == 0 then table.insert(lines, "Nessun problema lessicale rilevato.") end
    result.Text = table.concat(lines, "\n")
end
toggle.Click:Connect(function() widget.Enabled = not widget.Enabled end)
check.MouseButton1Click:Connect(function() send("Analizza il file selezionato") end)
ask.MouseButton1Click:Connect(function() send(question.Text) end)
