param(
    [Parameter(Mandatory = $true)]
    [string]$ObjetivaCsv,
    [Parameter(Mandatory = $true)]
    [string]$DiscursivaCsv,
    [Parameter(Mandatory = $true)]
    [string]$HeteroidentificacaoCsv,
    [Parameter(Mandatory = $true)]
    [string]$PericiaCsv,
    [Parameter(Mandatory = $true)]
    [string]$ResultadoFinalCsv
)

$roleColumn = 'Cargo / ' + [char]0x00C1 + 'rea'
$registrationColumn = 'Inscri' + [char]0x00E7 + [char]0x00E3 + 'o'
$statusColumn = 'Situa' + [char]0x00E7 + [char]0x00E3 + 'o'
$stageResultColumn = 'Resultado da etapa'
$officialRankColumn = 'Classifica' + [char]0x00E7 + [char]0x00E3 + 'o oficial'
$notQualified = 'N' + [char]0x00E3 + 'o enquadrado'
$validStageResults = @('Enquadrado', $notQualified, 'Ausente')
$objective = @(Import-Csv -LiteralPath $ObjetivaCsv -Delimiter ';' -Encoding UTF8)
$written = @(Import-Csv -LiteralPath $DiscursivaCsv -Delimiter ';' -Encoding UTF8)
$heteroidentification = @(Import-Csv -LiteralPath $HeteroidentificacaoCsv -Delimiter ';' -Encoding UTF8)
$medicalExamination = @(Import-Csv -LiteralPath $PericiaCsv -Delimiter ';' -Encoding UTF8)
if ($objective.Count -eq 0 -or $written.Count -eq 0 -or $heteroidentification.Count -eq 0 -or $medicalExamination.Count -eq 0 -or $objective[0].PSObject.Properties.Name -notcontains $roleColumn -or $written[0].PSObject.Properties.Name -notcontains $roleColumn -or $objective[0].PSObject.Properties.Name -notcontains $registrationColumn -or $written[0].PSObject.Properties.Name -notcontains $registrationColumn -or $objective[0].PSObject.Properties.Name -notcontains $statusColumn -or $written[0].PSObject.Properties.Name -notcontains $statusColumn -or $objective[0].PSObject.Properties.Name -notcontains 'Nota objetiva' -or $written[0].PSObject.Properties.Name -notcontains 'Nota discursiva' -or $heteroidentification[0].PSObject.Properties.Name -notcontains $registrationColumn -or $medicalExamination[0].PSObject.Properties.Name -notcontains $registrationColumn -or $heteroidentification[0].PSObject.Properties.Name -notcontains $stageResultColumn -or $medicalExamination[0].PSObject.Properties.Name -notcontains $stageResultColumn) {
    throw 'Os CSVs estao vazios ou nao possuem as colunas necessarias.'
}
$officialResults = @(Import-Csv -LiteralPath $ResultadoFinalCsv -Delimiter ';' -Encoding UTF8)
if ($officialResults.Count -eq 0 -or $officialResults[0].PSObject.Properties.Name -notcontains $roleColumn -or $officialResults[0].PSObject.Properties.Name -notcontains $registrationColumn -or $officialResults[0].PSObject.Properties.Name -notcontains 'Nome' -or $officialResults[0].PSObject.Properties.Name -notcontains 'Nascimento' -or $officialResults[0].PSObject.Properties.Name -notcontains 'Nota objetiva' -or $officialResults[0].PSObject.Properties.Name -notcontains 'Nota discursiva' -or $officialResults[0].PSObject.Properties.Name -notcontains $statusColumn -or $officialResults[0].PSObject.Properties.Name -notcontains $officialRankColumn) {
    throw 'O CSV do resultado final esta vazio ou nao possui as colunas necessarias.'
}

function ConvertTo-DisplayStatus([string]$Status) {
    switch -Regex ($Status.Trim()) {
        '^Aprovado$' { return 'Aprovado' }
        '^Aprovado\s+PcD$' { return 'Aprovado PCD' }
        '^Aprovado\s+Negro$' { return 'Aprovado Negro' }
        '^Aprovado\s+PcD\s+Negro$' { return 'Aprovado PCD/Negro' }
        default { throw 'Situacao de aprovacao nao reconhecida.' }
    }
}

$objectiveById = @{}
foreach ($entry in $objective) {
    $registration = $entry.$registrationColumn.Trim()
    if (-not $registration -or $objectiveById.ContainsKey($registration)) { throw 'Inscricao vazia ou duplicada na objetiva.' }
    $null = ConvertTo-DisplayStatus $entry.$statusColumn
    $objectiveById[$registration] = $entry
}
$writtenById = @{}
foreach ($entry in $written) {
    $registration = $entry.$registrationColumn.Trim()
    if (-not $registration -or $writtenById.ContainsKey($registration) -or -not $objectiveById.ContainsKey($registration)) { throw 'Inscricao da discursiva vazia, duplicada ou ausente na objetiva.' }
    $original = $objectiveById[$registration]
    if ($entry.$roleColumn -ne $original.$roleColumn -or $entry.Nome -cne $original.Nome -or $entry.Nascimento -ne $original.Nascimento) { throw 'Dados divergentes entre objetiva e discursiva.' }
    $null = ConvertTo-DisplayStatus $entry.$statusColumn
    $writtenById[$registration] = $entry
}

function New-StageIndex([object[]]$Rows, [string]$Description) {
    $byId = @{}
    foreach ($entry in $Rows) {
        $registration = $entry.$registrationColumn.Trim()
        $result = $entry.$stageResultColumn.Trim()
        if (-not $registration -or $byId.ContainsKey($registration) -or $validStageResults -notcontains $result) {
            throw "Inscricao vazia, duplicada ou resultado invalido em $Description."
        }
        $byId[$registration] = $entry
    }
    return $byId
}

function Resolve-QuotaStatus([string]$Status, [string]$Registration, [hashtable]$HeteroById, [hashtable]$MedicalById) {
    $displayStatus = ConvertTo-DisplayStatus $Status
    $ppp = $displayStatus -match 'Negro'
    $pcd = $displayStatus -match 'PCD'
    if ($HeteroById.ContainsKey($Registration) -and $HeteroById[$Registration].$stageResultColumn -eq 'Enquadrado') { $ppp = $true }
    if ($MedicalById.ContainsKey($Registration) -and $MedicalById[$Registration].$stageResultColumn -eq 'Enquadrado') { $pcd = $true }
    if ($ppp -and $pcd) { return 'Aprovado PCD/Negro' }
    if ($ppp) { return 'Aprovado Negro' }
    if ($pcd) { return 'Aprovado PCD' }
    return 'Aprovado'
}

$heteroidentificationById = New-StageIndex $heteroidentification 'heteroidentificacao'
$medicalExaminationById = New-StageIndex $medicalExamination 'pericia medica'
$culture = [System.Globalization.CultureInfo]::GetCultureInfo('pt-BR')
foreach ($entry in $written) {
    $registration = $entry.$registrationColumn.Trim()
    $objectiveEntry = $objectiveById[$registration]
    $expectedStatus = Resolve-QuotaStatus $objectiveEntry.$statusColumn $registration $heteroidentificationById $medicalExaminationById
    if ((ConvertTo-DisplayStatus $entry.$statusColumn) -cne $expectedStatus) { throw 'Situacao da discursiva definitiva diverge dos resultados finais das cotas.' }
}
$officialById = @{}
$officialRanksByCareer = @{}
foreach ($entry in $officialResults) {
    $registration = $entry.$registrationColumn.Trim()
    if (-not $registration -or $officialById.ContainsKey($registration) -or -not $writtenById.ContainsKey($registration)) { throw 'Inscricao do resultado final vazia, duplicada ou ausente na discursiva definitiva.' }
    $objectiveEntry = $objectiveById[$registration]
    $writtenEntry = $writtenById[$registration]
    if ($entry.$roleColumn -ne $objectiveEntry.$roleColumn -or $entry.Nome -cne $objectiveEntry.Nome -or $entry.Nascimento -ne $objectiveEntry.Nascimento) { throw 'Dados divergentes entre resultado final e objetiva.' }
    $officialObjective = [decimal]0
    $officialWritten = [decimal]0
    $rank = 0
    if (-not [decimal]::TryParse($entry.'Nota objetiva', [System.Globalization.NumberStyles]::Number, $culture, [ref]$officialObjective) -or -not [decimal]::TryParse($entry.'Nota discursiva', [System.Globalization.NumberStyles]::Number, $culture, [ref]$officialWritten) -or -not [int]::TryParse($entry.$officialRankColumn, [ref]$rank) -or $rank -lt 1) {
        throw 'Nota ou classificacao invalida no resultado final.'
    }
    $sourceObjective = [decimal]0
    $sourceWritten = [decimal]0
    if (-not [decimal]::TryParse($objectiveEntry.'Nota objetiva', [System.Globalization.NumberStyles]::Number, $culture, [ref]$sourceObjective) -or -not [decimal]::TryParse($writtenEntry.'Nota discursiva', [System.Globalization.NumberStyles]::Number, $culture, [ref]$sourceWritten)) {
        throw 'Nota invalida nas fontes da objetiva ou discursiva.'
    }
    if ($officialObjective -ne $sourceObjective -or $officialWritten -ne $sourceWritten) { throw 'Notas do resultado final divergem das fontes definitivas.' }
    if ((ConvertTo-DisplayStatus $entry.$statusColumn) -cne (Resolve-QuotaStatus $objectiveEntry.$statusColumn $registration $heteroidentificationById $medicalExaminationById)) { throw 'Situacao do resultado final diverge dos resultados definitivos das cotas.' }
    if (-not $officialRanksByCareer.ContainsKey($entry.$roleColumn)) { $officialRanksByCareer[$entry.$roleColumn] = @{} }
    if ($officialRanksByCareer[$entry.$roleColumn].ContainsKey($rank)) { throw 'Classificacao oficial duplicada no mesmo cargo.' }
    $officialRanksByCareer[$entry.$roleColumn][$rank] = $true
    $officialById[$registration] = $entry
}
if ($officialResults.Count -ne $written.Count) { throw 'A quantidade de resultados finais diverge da discursiva definitiva.' }
foreach ($career in $officialRanksByCareer.Keys) {
    $ranks = @($officialRanksByCareer[$career].Keys | Sort-Object { [int]$_ })
    for ($index = 0; $index -lt $ranks.Count; $index++) {
        if ([int]$ranks[$index] -ne $index + 1) { throw 'Classificacao oficial fora de sequencia.' }
    }
}
$notQualifiedPpp = "$notQualified PPP"
$notQualifiedPcd = "$notQualified PCD"
$periciaLabel = 'Per' + [char]0x00ED + 'cia'
$heteroidentificationLabel = 'Heteroidentifica' + [char]0x00E7 + [char]0x00E3 + 'o'
$absentPpp = "Ausente $heteroidentificationLabel"
$absentPcd = "Ausente $periciaLabel PCD"

$data = @(
    foreach ($career in ($objective | Group-Object $roleColumn)) {
        $results = @(
            foreach ($entry in $career.Group) {
                $birth = [datetime]::MinValue
                if (-not [datetime]::TryParseExact($entry.Nascimento, 'dd/MM/yyyy', [System.Globalization.CultureInfo]::InvariantCulture, [System.Globalization.DateTimeStyles]::None, [ref]$birth)) { throw 'Data de nascimento invalida.' }
                $score = [decimal]0
                if (-not [decimal]::TryParse($entry.'Nota objetiva', [System.Globalization.NumberStyles]::Number, $culture, [ref]$score) -or $score -lt 0 -or $score -gt 100) { throw 'Nota objetiva invalida.' }
                $writtenScore = $null
                $registration = $entry.$registrationColumn.Trim()
                if ($writtenById.ContainsKey($registration)) {
                    $value = [decimal]0
                    if (-not [decimal]::TryParse($writtenById[$registration].'Nota discursiva', [System.Globalization.NumberStyles]::Number, $culture, [ref]$value) -or $value -lt 0 -or $value -gt 20) { throw 'Nota discursiva invalida.' }
                    $writtenScore = $value
                }
                $status = Resolve-QuotaStatus $entry.$statusColumn $registration $heteroidentificationById $medicalExaminationById
                $officialRank = $null
                if ($writtenById.ContainsKey($registration)) { $officialRank = [int]$officialById[$registration].$officialRankColumn }
                $observations = @()
                if ($heteroidentificationById.ContainsKey($registration)) {
                    $stageResult = $heteroidentificationById[$registration].$stageResultColumn
                    if ($stageResult -eq $notQualified) { $observations += $notQualifiedPpp }
                    elseif ($stageResult -eq 'Ausente') { $observations += $absentPpp }
                }
                if ($medicalExaminationById.ContainsKey($registration)) {
                    $stageResult = $medicalExaminationById[$registration].$stageResultColumn
                    if ($stageResult -eq $notQualified) { $observations += $notQualifiedPcd }
                    elseif ($stageResult -eq 'Ausente') { $observations += $absentPcd }
                }
                [pscustomobject]@{ classificacao = $null; nome = $entry.Nome; nascimento = $entry.Nascimento; objetiva = $score; discursiva = $writtenScore; titulos = $null; final = $null; ordemDesempate = $officialRank; situacao = $status; observacoes = $observations }
            }
        )
        [pscustomobject]@{ cargo = $career.Name; fase = 'reaplicacao'; resultados = $results }
    }
)
if ($data.Count -ne 4) { throw 'Quantidade inesperada de cargos na reaplicacao.' }
$json = ConvertTo-Json -InputObject $data -Depth 5 -Compress
Set-Content -LiteralPath (Join-Path $PSScriptRoot '..\js\resultado-reaplicacao.js') -Value "const contestReapplicationData = $json;" -Encoding UTF8
Write-Output "Objetiva: $($objective.Count); discursiva: $($written.Count); cargos: $($data.Count)."