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
        # Match any block of decorators followed by the field declaration.
        # e.g., @Column(...) \n fieldName: string;
        # or @Expose() \n @Type(...) \n fieldName?: string;
        
        # Regex explanation:
        # (?:^[ \t]*@[a-zA-Z0-9_]+\([^)]*\)[ \t]*\n)*   <-- Zero or more decorators
        # ^[ \t]*([a-zA-Z0-9_]+)?[ \t]*field[?: \t].*?\n <-- The field declaration
        
        # We need a regex that matches decorators, optionally some comments, and then the field.
        # It's easier to match the field, then look backwards to delete preceding decorators.
        
        # Let's match the field first:
        pattern = r"(?:(?:[ \t]*@[a-zA-Z0-9_]+\([^)]*\)[ \t]*\n)+)?[ \t]*(?:public\s+|private\s+)?(?:readonly\s+)?" + field + r"[?: \t].*?;\n"
        
        content = re.sub(pattern, "", content, flags=re.MULTILINE)
        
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
