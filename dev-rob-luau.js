/* Esempi Luau modificabili, inseriti solo in file vuoti. */
window.C14=window.C14||{};
C14.RobLuau=(()=>{
  const examples=[
    [/checkpoint|respawn|rinascita/,"ServerScriptService · Script",`local Players = game:GetService("Players")
local checkpoint = workspace:WaitForChild("Checkpoint")
local positions: {[number]: CFrame} = {}

checkpoint.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local player = character and Players:GetPlayerFromCharacter(character)
    if player then
        positions[player.UserId] = checkpoint.CFrame * CFrame.new(0, 4, 0)
    end
end)

local function bind(player: Player)
    player.CharacterAdded:Connect(function(character)
        local position = positions[player.UserId]
        if position then
            character:WaitForChild("HumanoidRootPart")
            character:PivotTo(position)
        end
    end)
end
Players.PlayerAdded:Connect(bind)
for _, player in Players:GetPlayers() do bind(player) end
Players.PlayerRemoving:Connect(function(player) positions[player.UserId] = nil end)
`],
    [/monet|coin/,"Script dentro la Part della moneta",`local Players = game:GetService("Players")
local coin = script.Parent
local busy: {[number]: boolean} = {}

coin.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local player = character and Players:GetPlayerFromCharacter(character)
    if not player or busy[player.UserId] then return end
    busy[player.UserId] = true
    player:SetAttribute("Coins", (player:GetAttribute("Coins") or 0) + 1)
    task.delay(1, function() busy[player.UserId] = nil end)
end)
`],
    [/tween|piattaforma mobile|porta automatica/,"Script dentro una Part ancorata",`local TweenService = game:GetService("TweenService")
local part = script.Parent
local start = part.CFrame
local goal = start * CFrame.new(0, 0, -8)
local info = TweenInfo.new(2, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
while true do
    local forward = TweenService:Create(part, info, {CFrame = goal})
    forward:Play()
    forward.Completed:Wait()
    local back = TweenService:Create(part, info, {CFrame = start})
    back:Play()
    back.Completed:Wait()
end
`],
    [/leaderstats|classifica/,"ServerScriptService · Script",`local Players = game:GetService("Players")
local function setup(player: Player)
    local folder = Instance.new("Folder")
    folder.Name = "leaderstats"
    local score = Instance.new("IntValue")
    score.Name = "Punti"
    score.Value = 0
    score.Parent = folder
    folder.Parent = player
end
Players.PlayerAdded:Connect(setup)
for _, player in Players:GetPlayers() do setup(player) end
`]
  ];
  function answer(req){
    if(req.context?.module!=="Script"||!/^(?:crea|scrivi|genera|fammi)\b/i.test(req.message)||!/luau|roblox|script/i.test(req.message))return null;
    const item=examples.find(([pattern])=>pattern.test(req.message.toLowerCase()));if(!item)return null;
    if(req.canEdit===false)return {reply:"Attiva Permetti Modifica per preparare il template."};
    if(String(req.context.text||"").trim())return {reply:"Apri un file vuoto per preparare questo template. Il file attuale resta invariato."};
    return {reply:"Ho preparato un esempio Luau. Posizione in Studio · "+item[1]+". Verificalo in Play prima di usarlo.",preview:item[1],expression:"focused",
      actions:[{type:"replace_range",start:0,end:0,text:item[2]}]};
  }
  return {answer};
})();
