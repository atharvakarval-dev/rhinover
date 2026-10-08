import re
import os

target_fields = [
    "primaryUseCase", "painDesiredOutcome", "urgency", "decisionMakerAccess",
    "budgetStrategicValue", "partnershipCapacity", "technicalRequirements",
    "engagementType", "proposalDate", "contractDate", "primaryPain"
]

def clean_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    for field in target_fields:
        # Match optional decorators, then the field declaration.
        pattern = r"(?:^[ \t]*@.*?\n)*^[ \t]*(?:public\s+|private\s+)?(?:readonly\s+)?" + field + r"[?: \t].*?;\n"
        content = re.sub(pattern, "", content, flags=re.MULTILINE)
        
    # Remove any extra blank lines left over (more than 2 consecutive newlines)
    content = re.sub(r'\n{3,}', '\n\n', content)
        
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

files_to_clean = [
    r"a:\Rhinover\backend\src\modules\deals\entities\deal.entity.ts",
    r"a:\Rhinover\backend\src\modules\deals\dto\create-deal.dto.ts",
    r"a:\Rhinover\backend\src\modules\deals\dto\deal.response.dto.ts",
    r"a:\Rhinover\backend\src\modules\companies\entities\company.entity.ts",
    r"a:\Rhinover\backend\src\modules\companies\dto\company.response.dto.ts",
    r"a:\Rhinover\backend\src\modules\companies\dto\create-company.dto.ts",
    r"a:\Rhinover\backend\src\modules\companies\dto\update-company.dto.ts"
]

for f in files_to_clean:
    clean_file(f)
