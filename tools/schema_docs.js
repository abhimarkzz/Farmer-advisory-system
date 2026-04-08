const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType,
  LevelFormat,
  Header,
  Footer,
  PageBreak,
  SimpleField,
} = require('docx');
const fs = require('fs');

// ─── Color palette ────────────────────────────────────────────────────────────
const C = {
  green: '1A5E35',
  greenLight: '2D7A4F',
  greenBg: 'E8F5EE',
  amber: 'B45309',
  amberBg: 'FEF3C7',
  skyBg: 'EFF8FF',
  sky: '1174CC',
  border: 'C8DDD0',
  headerText: 'FFFFFF',
  muted: '6B7280',
  dark: '1A1A1A',
  red: '991B1B',
  redBg: 'FEF2F2',
  tableBg: 'F0F7F2',
  rowAlt: 'F9FBF9',
};

// ─── Border helpers ───────────────────────────────────────────────────────────
const border = (color = C.border) => ({ style: BorderStyle.SINGLE, size: 1, color });
const borders = (color = C.border) => ({
  top: border(color),
  bottom: border(color),
  left: border(color),
  right: border(color),
});
const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

// ─── Text helpers ─────────────────────────────────────────────────────────────
const t = (text, opts = {}) =>
  new TextRun({ text: String(text), font: 'Arial', size: 20, ...opts });
const tb = (text, opts = {}) => t(text, { bold: true, ...opts });
const tm = (text, opts = {}) =>
  new TextRun({ text: String(text), font: 'Courier New', size: 18, ...opts });

const para = (children, opts = {}) =>
  new Paragraph({
    children: Array.isArray(children) ? children : [children],
    spacing: { before: 60, after: 60 },
    ...opts,
  });

const heading1 = (text) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text, font: 'Arial', size: 32, bold: true, color: C.green })],
    spacing: { before: 360, after: 120 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.green, space: 4 } },
  });

const heading2 = (text) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text, font: 'Arial', size: 26, bold: true, color: C.greenLight })],
    spacing: { before: 280, after: 100 },
  });

const heading3 = (text) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [new TextRun({ text, font: 'Arial', size: 22, bold: true, color: C.amber })],
    spacing: { before: 200, after: 80 },
  });

const spacer = (lines = 1) =>
  Array.from(
    { length: lines },
    () => new Paragraph({ children: [t('')], spacing: { before: 0, after: 0 } }),
  );

const bullet = (text, level = 0) =>
  new Paragraph({
    numbering: { reference: 'bullets', level },
    children: [t(text, { size: 20 })],
    spacing: { before: 40, after: 40 },
  });

const note = (text, color = C.amberBg, textColor = C.amber) =>
  new Paragraph({
    children: [t(text, { color: textColor, italics: true, size: 18 })],
    spacing: { before: 80, after: 80 },
    indent: { left: 360 },
    border: { left: { style: BorderStyle.SINGLE, size: 12, color: textColor, space: 8 } },
    shading: { fill: color, type: ShadingType.CLEAR },
  });

// ─── Table helpers ────────────────────────────────────────────────────────────
const PAGE_W = 9360; // US Letter 1" margins

function hCell(text, w) {
  return new TableCell({
    width: { size: w, type: WidthType.DXA },
    shading: { fill: C.green, type: ShadingType.CLEAR },
    borders: borders(C.green),
    margins: { top: 100, bottom: 100, left: 120, right: 120 },
    children: [
      new Paragraph({
        children: [new TextRun({ text, font: 'Arial', size: 20, bold: true, color: 'FFFFFF' })],
        spacing: { before: 0, after: 0 },
      }),
    ],
  });
}

function dCell(text, w, alt = false, mono = false) {
  const fill = alt ? C.rowAlt : 'FFFFFF';
  const run = mono
    ? new TextRun({ text: String(text), font: 'Courier New', size: 18, color: C.green })
    : new TextRun({ text: String(text), font: 'Arial', size: 18, color: C.dark });
  return new TableCell({
    width: { size: w, type: WidthType.DXA },
    shading: { fill, type: ShadingType.CLEAR },
    borders: borders(C.border),
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({ children: [run], spacing: { before: 0, after: 0 } })],
  });
}

function pkCell(text, w, alt = false) {
  return new TableCell({
    width: { size: w, type: WidthType.DXA },
    shading: { fill: alt ? C.rowAlt : 'FFFFFF', type: ShadingType.CLEAR },
    borders: borders(C.border),
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text: String(text),
            font: 'Courier New',
            size: 18,
            bold: true,
            color: C.amber,
          }),
        ],
        spacing: { before: 0, after: 0 },
      }),
    ],
  });
}

function makeTable(headers, colWidths, rows) {
  const totalW = colWidths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: totalW, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      new TableRow({ children: headers.map((h, i) => hCell(h, colWidths[i])) }),
      ...rows.map(
        (row, ri) =>
          new TableRow({
            children: row.map((cell, ci) => {
              if (typeof cell === 'object' && cell.pk)
                return pkCell(cell.val, colWidths[ci], ri % 2 === 1);
              return dCell(
                cell,
                colWidths[ci],
                ri % 2 === 1,
                typeof cell === 'object' && cell.mono,
              );
            }),
          }),
      ),
    ],
  });
}

// ─── Relationship diagram (ASCII in a styled box) ─────────────────────────────
function relBox(lines) {
  return new Table({
    width: { size: PAGE_W, type: WidthType.DXA },
    columnWidths: [PAGE_W],
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: PAGE_W, type: WidthType.DXA },
            shading: { fill: '0F2E1A', type: ShadingType.CLEAR },
            borders: borders('0F2E1A'),
            margins: { top: 200, bottom: 200, left: 360, right: 360 },
            children: lines.map(
              (line) =>
                new Paragraph({
                  children: [
                    new TextRun({ text: line, font: 'Courier New', size: 18, color: '86EFAC' }),
                  ],
                  spacing: { before: 0, after: 0 },
                }),
            ),
          }),
        ],
      }),
    ],
  });
}

// ─── Column definition rows (for schema tables) ───────────────────────────────
// col widths: name=2000 type=1400 null=700 key=700 default=1200 desc=3360 → total 9360
const COL_SCHEMA = [2000, 1700, 700, 800, 1200, 2960];
const COL_SCHEMA_H = ['Column Name', 'Data Type', 'Nullable', 'Key', 'Default', 'Description'];

function schemaRow(name, type, nullable, key, def, desc, isPk = false) {
  return [
    isPk ? { pk: true, val: name } : name,
    { mono: true, val: type },
    nullable,
    key,
    def,
    desc,
  ];
}

// ─── Main document ─────────────────────────────────────────────────────────────
const doc = new Document({
  numbering: {
    config: [
      {
        reference: 'bullets',
        levels: [
          {
            level: 0,
            format: LevelFormat.BULLET,
            text: '\u2022',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } },
          },
          {
            level: 1,
            format: LevelFormat.BULLET,
            text: '\u25E6',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 1080, hanging: 360 } } },
          },
        ],
      },
      {
        reference: 'numbered',
        levels: [
          {
            level: 0,
            format: LevelFormat.DECIMAL,
            text: '%1.',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } },
          },
        ],
      },
    ],
  },
  styles: {
    default: { document: { run: { font: 'Arial', size: 20 } } },
    paragraphStyles: [
      {
        id: 'Heading1',
        name: 'Heading 1',
        basedOn: 'Normal',
        next: 'Normal',
        quickFormat: true,
        run: { size: 32, bold: true, font: 'Arial' },
        paragraph: { spacing: { before: 360, after: 120 }, outlineLevel: 0 },
      },
      {
        id: 'Heading2',
        name: 'Heading 2',
        basedOn: 'Normal',
        next: 'Normal',
        quickFormat: true,
        run: { size: 26, bold: true, font: 'Arial' },
        paragraph: { spacing: { before: 280, after: 100 }, outlineLevel: 1 },
      },
      {
        id: 'Heading3',
        name: 'Heading 3',
        basedOn: 'Normal',
        next: 'Normal',
        quickFormat: true,
        run: { size: 22, bold: true, font: 'Arial' },
        paragraph: { spacing: { before: 200, after: 80 }, outlineLevel: 2 },
      },
    ],
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
        },
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: 'KisanSathi — Farmer Advisory System',
                  font: 'Arial',
                  size: 18,
                  color: C.muted,
                }),
                new TextRun({
                  text: '    |    MySQL Database Schema',
                  font: 'Arial',
                  size: 18,
                  color: C.muted,
                }),
              ],
              border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.border, space: 4 } },
              spacing: { before: 0, after: 120 },
            }),
          ],
        }),
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: 'Confidential — Internal Technical Document    |    Page ',
                  font: 'Arial',
                  size: 16,
                  color: C.muted,
                }),
                new SimpleField('PAGE'),
              ],
              alignment: AlignmentType.CENTER,
              border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.border, space: 4 } },
              spacing: { before: 120, after: 0 },
            }),
          ],
        }),
      },
      children: [
        // ══════════════════════════════════════════════════════════════════════
        // TITLE BLOCK
        // ══════════════════════════════════════════════════════════════════════
        new Paragraph({
          children: [
            new TextRun({
              text: 'KisanSathi',
              font: 'Arial',
              size: 56,
              bold: true,
              color: C.green,
            }),
          ],
          spacing: { before: 240, after: 40 },
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: 'Farmer Advisory System — MySQL Database Schema',
              font: 'Arial',
              size: 28,
              color: C.muted,
            }),
          ],
          spacing: { before: 0, after: 40 },
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: 'Database Design · Normalization · Entity Relationships',
              font: 'Arial',
              size: 20,
              italics: true,
              color: C.greenLight,
            }),
          ],
          spacing: { before: 0, after: 0 },
          border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: C.green, space: 8 } },
        }),
        ...spacer(1),

        // ══════════════════════════════════════════════════════════════════════
        // SECTION 1 — OVERVIEW
        // ══════════════════════════════════════════════════════════════════════
        heading1('1. Database Overview'),

        para([
          t(
            'The KisanSathi database is a MySQL 8.x relational schema designed to support a multi-role farmer advisory platform. It stores user accounts, crop catalogues, farmer field records, expert advisories, real-time weather references, market prices, and alert delivery logs. The schema follows ',
          ),
        ]),
        para([
          tb('Third Normal Form (3NF)'),
          t(
            ' with targeted denormalization only where read performance demands it (e.g., cached weather snapshots, mandi price archival).',
          ),
        ]),
        ...spacer(1),

        // Database summary table
        makeTable(
          ['Component', 'Tables', 'Key Concern'],
          [3000, 2000, 4360],
          [
            ['Identity & Access', '1 — users', 'Authentication, role-based access'],
            ['Crop Catalogue', '1 — crops', 'Reusable growing-condition reference'],
            [
              'Farmer Operations',
              '2 — farmer_crops, soil_profiles',
              'Per-field crop tracking & soil data',
            ],
            [
              'Advisory System',
              '2 — advisories, advisory_feedback',
              'Expert + AI-generated guidance',
            ],
            ['Weather', '1 — weather_snapshots', 'Cached API responses for the rule engine'],
            ['Market Prices', '1 — market_prices', 'Mandi price history & trend tracking'],
            ['Alerts / Notifications', '1 — alerts', 'Per-farmer notification delivery log'],
          ],
        ),
        ...spacer(1),

        // ══════════════════════════════════════════════════════════════════════
        // SECTION 2 — ERD / RELATIONSHIPS
        // ══════════════════════════════════════════════════════════════════════
        heading1('2. Entity Relationship Overview'),

        para([
          t(
            'The diagram below shows the primary entities and their cardinality. Foreign key lines represent one-to-many (1:N) relationships unless annotated.',
          ),
        ]),
        ...spacer(1),

        relBox([
          '  users (1)',
          '    |__ farmer_crops (N)  ──>  crops (1)',
          '    |__ alerts (N)        ──>  advisories (1)',
          '    |__ advisory_feedback (N) ──> advisories (1)',
          '    |__ advisories (N)    [expert_id, nullable]',
          '',
          '  crops (1)',
          '    |__ farmer_crops (N)',
          '    |__ advisories (N)    [crop_id, nullable = general advisory]',
          '    |__ market_prices (N)',
          '    |__ weather_snapshots (N)  [soft link via district+state]',
          '',
          '  Standalone / Reference',
          '    soil_profiles  ──>  users (farmer_id)',
          '    weather_snapshots  [keyed by district + state + date]',
        ]),
        ...spacer(1),

        // Relationship narrative
        heading2('2.1 Relationship Descriptions'),

        makeTable(
          ['From Table', 'To Table', 'Type', 'FK Column', 'Notes'],
          [1600, 1800, 800, 1600, 3560],
          [
            ['users', 'farmer_crops', '1 : N', 'farmer_id', 'One farmer owns many field records'],
            [
              'crops',
              'farmer_crops',
              '1 : N',
              'crop_id',
              'Same crop catalogue entry reused across farmers',
            ],
            [
              'users',
              'advisories',
              '1 : N',
              'expert_id',
              'Nullable — NULL means system-generated advisory',
            ],
            [
              'crops',
              'advisories',
              '1 : N',
              'crop_id',
              'Nullable — NULL means advisory applies to all crops',
            ],
            [
              'advisories',
              'alerts',
              '1 : N',
              'advisory_id',
              'One advisory can trigger alerts for many farmers',
            ],
            ['users', 'alerts', '1 : N', 'farmer_id', 'Each alert targets a specific farmer'],
            [
              'advisories',
              'advisory_feedback',
              '1 : N',
              'advisory_id',
              'Farmers rate advisories; one advisory, many ratings',
            ],
            [
              'users',
              'advisory_feedback',
              '1 : N',
              'farmer_id',
              'One farmer can rate multiple advisories',
            ],
            [
              'users',
              'soil_profiles',
              '1 : N',
              'farmer_id',
              'A farmer may register multiple field soil profiles',
            ],
            [
              'crops',
              'market_prices',
              '1 : N',
              'crop_id',
              'Many price records (date × market) per crop',
            ],
          ],
        ),
        ...spacer(1),

        // ══════════════════════════════════════════════════════════════════════
        // SECTION 3 — TABLE DEFINITIONS
        // ══════════════════════════════════════════════════════════════════════
        heading1('3. Table Definitions'),

        // ── 3.1 users ─────────────────────────────────────────────────────────
        heading2('3.1  users'),
        para([
          t(
            'Stores all platform accounts — farmers, experts, and admins. Role-based access control is enforced at the application layer via Spring Security; the ',
          ),
          tm('role'),
          t(' column drives '),
          tm('@PreAuthorize'),
          t(' annotations.'),
        ]),
        ...spacer(1),

        makeTable(COL_SCHEMA_H, COL_SCHEMA, [
          schemaRow(
            'id',
            'BIGINT UNSIGNED',
            'NO',
            'PK',
            'AUTO_INCREMENT',
            'Surrogate primary key',
            true,
          ),
          schemaRow(
            'email',
            'VARCHAR(100)',
            'NO',
            'UQ',
            '',
            'Login identifier; unique across platform',
          ),
          schemaRow(
            'password_hash',
            'VARCHAR(255)',
            'NO',
            '',
            '',
            'BCrypt hash — never store plain text',
          ),
          schemaRow('full_name', 'VARCHAR(100)', 'NO', '', '', 'Display name'),
          schemaRow(
            'phone',
            'VARCHAR(15)',
            'YES',
            '',
            'NULL',
            'Indian mobile; 10 digits starting 6–9',
          ),
          schemaRow(
            'role',
            "ENUM('FARMER','EXPERT','ADMIN')",
            'NO',
            '',
            "'FARMER'",
            'Drives Spring Security role grants',
          ),
          schemaRow(
            'status',
            "ENUM('ACTIVE','INACTIVE','SUSPENDED')",
            'NO',
            '',
            "'ACTIVE'",
            'SUSPENDED blocks login immediately',
          ),
          schemaRow(
            'created_at',
            'DATETIME',
            'NO',
            '',
            'CURRENT_TIMESTAMP',
            'Set on INSERT; immutable',
          ),
          schemaRow(
            'updated_at',
            'DATETIME',
            'NO',
            '',
            'ON UPDATE NOW()',
            'Auto-updated by MySQL trigger',
          ),
        ]),

        ...spacer(1),
        para([
          tb('Indexes: '),
          tm('UQ(email)'),
          t(', '),
          tm('IDX(role)'),
          t(', '),
          tm('IDX(status)'),
        ]),
        note(
          'Soft suspension via status = SUSPENDED is preferred over hard deletion; all foreign keys remain valid.',
          C.amberBg,
          C.amber,
        ),

        // ── 3.2 crops ─────────────────────────────────────────────────────────
        ...spacer(1),
        heading2('3.2  crops'),
        para([
          t('Catalogue of all supported crops with growing-condition constraints. This is a '),
          tb('reference table'),
          t(' — shared across all farmers. The rule engine in '),
          tm('AdvisoryEngine.java'),
          t(' reads '),
          tm('min_temperature'),
          t(', '),
          tm('max_temperature'),
          t(', and '),
          tm('suitable_soil_types'),
          t(' to evaluate crop suitability.'),
        ]),
        ...spacer(1),

        makeTable(COL_SCHEMA_H, COL_SCHEMA, [
          schemaRow('id', 'BIGINT UNSIGNED', 'NO', 'PK', 'AUTO_INCREMENT', 'Surrogate PK', true),
          schemaRow('name', 'VARCHAR(100)', 'NO', 'UQ', '', 'Common English name; must be unique'),
          schemaRow(
            'local_name',
            'VARCHAR(100)',
            'YES',
            '',
            'NULL',
            'Regional language name (optional)',
          ),
          schemaRow(
            'season',
            "ENUM('KHARIF','RABI','ZAID','PERENNIAL')",
            'NO',
            '',
            '',
            'Primary growing season',
          ),
          schemaRow(
            'crop_type',
            "ENUM('CEREAL','PULSE','OILSEED','VEGETABLE','FRUIT','SPICE','CASH_CROP','FODDER')",
            'NO',
            '',
            '',
            'Crop classification',
          ),
          schemaRow('description', 'TEXT', 'YES', '', 'NULL', 'Agronomic summary'),
          schemaRow(
            'min_temperature',
            'DECIMAL(5,2)',
            'NO',
            '',
            '',
            'Minimum viable temperature (°C)',
          ),
          schemaRow(
            'max_temperature',
            'DECIMAL(5,2)',
            'NO',
            '',
            '',
            'Maximum viable temperature (°C)',
          ),
          schemaRow('min_rainfall', 'DECIMAL(8,2)', 'NO', '', '', 'Minimum seasonal rainfall (mm)'),
          schemaRow('max_rainfall', 'DECIMAL(8,2)', 'NO', '', '', 'Maximum seasonal rainfall (mm)'),
          schemaRow(
            'suitable_soil_types',
            'VARCHAR(100)',
            'NO',
            '',
            '',
            'Comma-separated: LOAMY,SANDY,BLACK etc.',
          ),
          schemaRow(
            'duration_days',
            'SMALLINT UNSIGNED',
            'NO',
            '',
            '',
            'Typical crop cycle length in days',
          ),
          schemaRow(
            'states_grown',
            'VARCHAR(500)',
            'YES',
            '',
            'NULL',
            'Comma-separated Indian state names',
          ),
          schemaRow('active', 'TINYINT(1)', 'NO', '', '1', '0 = soft-deleted from catalogue'),
          schemaRow('created_at', 'DATETIME', 'NO', '', 'CURRENT_TIMESTAMP', ''),
          schemaRow('updated_at', 'DATETIME', 'NO', '', 'ON UPDATE NOW()', ''),
        ]),

        ...spacer(1),
        note(
          'suitable_soil_types is intentionally denormalized as a VARCHAR. A separate crop_soils junction table would be correct 3NF but adds a join for a field that is only used in LIKE queries by the rule engine.',
          C.skyBg,
          C.sky,
        ),

        // ── 3.3 farmer_crops ──────────────────────────────────────────────────
        ...spacer(1),
        heading2('3.3  farmer_crops'),
        para([
          t(
            'Tracks each crop a specific farmer is currently or has previously grown on a particular field. This is the ',
          ),
          tb('bridge table'),
          t(' between '),
          tm('users'),
          t(' (farmers) and '),
          tm('crops'),
          t(
            '. It captures field-level metadata — location, area, soil, sowing dates — that varies per farmer per season.',
          ),
        ]),
        ...spacer(1),

        makeTable(COL_SCHEMA_H, COL_SCHEMA, [
          schemaRow('id', 'BIGINT UNSIGNED', 'NO', 'PK', 'AUTO_INCREMENT', 'Surrogate PK', true),
          schemaRow(
            'farmer_id',
            'BIGINT UNSIGNED',
            'NO',
            'FK',
            '',
            'References users(id); DELETE RESTRICT',
          ),
          schemaRow(
            'crop_id',
            'BIGINT UNSIGNED',
            'NO',
            'FK',
            '',
            'References crops(id); DELETE RESTRICT',
          ),
          schemaRow('sowing_date', 'DATE', 'NO', '', '', 'Actual or planned sowing date'),
          schemaRow(
            'expected_harvest_date',
            'DATE',
            'YES',
            '',
            'NULL',
            'Estimated harvest; updated as season progresses',
          ),
          schemaRow(
            'land_area_acres',
            'DECIMAL(7,3)',
            'NO',
            '',
            '',
            'Field size; minimum 0.001 acre',
          ),
          schemaRow('district', 'VARCHAR(100)', 'NO', '', '', 'District for advisory matching'),
          schemaRow('state', 'VARCHAR(100)', 'NO', '', '', 'State for regional advisory targeting'),
          schemaRow(
            'soil_type',
            'VARCHAR(50)',
            'YES',
            '',
            'NULL',
            'LOAMY | SANDY | CLAY | BLACK | RED | SILT',
          ),
          schemaRow(
            'status',
            "ENUM('GROWING','HARVESTED','FAILED','ABANDONED')",
            'NO',
            '',
            "'GROWING'",
            'Lifecycle state of this field record',
          ),
          schemaRow('notes', 'VARCHAR(500)', 'YES', '', 'NULL', 'Free-text farmer notes'),
          schemaRow('created_at', 'DATETIME', 'NO', '', 'CURRENT_TIMESTAMP', ''),
        ]),

        ...spacer(1),
        para([
          tb('Indexes: '),
          tm('IDX(farmer_id)'),
          t(', '),
          tm('IDX(crop_id)'),
          t(', '),
          tm('IDX(farmer_id, status)'),
          t(' — supports fast lookup of active crops per farmer'),
        ]),

        // ── 3.4 soil_profiles ─────────────────────────────────────────────────
        ...spacer(1),
        heading2('3.4  soil_profiles'),
        para([
          t('Optional extended soil data per farmer field. Separated from '),
          tm('farmer_crops'),
          t(
            ' because soil test data is collected infrequently (annually) and independently of crop rotation. A farmer may have one profile per physical field, referenced by multiple crop season records.',
          ),
        ]),
        ...spacer(1),

        makeTable(COL_SCHEMA_H, COL_SCHEMA, [
          schemaRow('id', 'BIGINT UNSIGNED', 'NO', 'PK', 'AUTO_INCREMENT', '', true),
          schemaRow('farmer_id', 'BIGINT UNSIGNED', 'NO', 'FK', '', 'References users(id)'),
          schemaRow(
            'field_name',
            'VARCHAR(100)',
            'NO',
            '',
            '',
            'Farmer-given field name (e.g., "North Plot")',
          ),
          schemaRow('district', 'VARCHAR(100)', 'NO', '', '', 'Matches district in farmer_crops'),
          schemaRow('state', 'VARCHAR(100)', 'NO', '', '', ''),
          schemaRow('soil_type', 'VARCHAR(50)', 'NO', '', '', 'Primary soil classification'),
          schemaRow(
            'ph_level',
            'DECIMAL(4,2)',
            'YES',
            '',
            'NULL',
            '0–14 scale; optimal 6.0–7.5 for most crops',
          ),
          schemaRow(
            'nitrogen_ppm',
            'DECIMAL(8,2)',
            'YES',
            '',
            'NULL',
            'Available nitrogen (parts per million)',
          ),
          schemaRow('phosphorus_ppm', 'DECIMAL(8,2)', 'YES', '', 'NULL', 'Available phosphorus'),
          schemaRow('potassium_ppm', 'DECIMAL(8,2)', 'YES', '', 'NULL', 'Available potassium'),
          schemaRow(
            'organic_matter_pct',
            'DECIMAL(5,2)',
            'YES',
            '',
            'NULL',
            'Organic matter percentage',
          ),
          schemaRow('last_tested_date', 'DATE', 'YES', '', 'NULL', 'Date of most recent soil test'),
          schemaRow('notes', 'TEXT', 'YES', '', 'NULL', ''),
          schemaRow('created_at', 'DATETIME', 'NO', '', 'CURRENT_TIMESTAMP', ''),
          schemaRow('updated_at', 'DATETIME', 'NO', '', 'ON UPDATE NOW()', ''),
        ]),

        // ── 3.5 advisories ────────────────────────────────────────────────────
        ...spacer(1),
        heading2('3.5  advisories'),
        para([
          t('Stores both expert-authored and system-generated advisories. '),
          tm('expert_id = NULL'),
          t(' identifies engine-generated content. '),
          tm('crop_id = NULL'),
          t(' means the advisory applies to all crops. Targeting is achieved via '),
          tm('target_region'),
          t(', '),
          tm('target_season'),
          t(', and '),
          tm('target_soil_type'),
          t(' — all nullable (NULL = match any).'),
        ]),
        ...spacer(1),

        makeTable(COL_SCHEMA_H, COL_SCHEMA, [
          schemaRow('id', 'BIGINT UNSIGNED', 'NO', 'PK', 'AUTO_INCREMENT', '', true),
          schemaRow(
            'expert_id',
            'BIGINT UNSIGNED',
            'YES',
            'FK',
            'NULL',
            'NULL = AI/system-generated',
          ),
          schemaRow(
            'crop_id',
            'BIGINT UNSIGNED',
            'YES',
            'FK',
            'NULL',
            'NULL = applies to all crops',
          ),
          schemaRow('title', 'VARCHAR(200)', 'NO', '', '', 'Short summary shown in list view'),
          schemaRow('content', 'TEXT', 'NO', '', '', 'Full advisory body (Markdown supported)'),
          schemaRow(
            'advisory_type',
            "ENUM('PEST_DISEASE','WEATHER_ALERT','SOWING_RECOMMENDATION','IRRIGATION','FERTILIZER','HARVEST','MARKET','GENERAL')",
            'NO',
            '',
            "'GENERAL'",
            'Category drives UI icon and filtering',
          ),
          schemaRow(
            'severity',
            "ENUM('LOW','MEDIUM','HIGH','CRITICAL')",
            'NO',
            '',
            "'LOW'",
            'Drives notification priority',
          ),
          schemaRow(
            'target_region',
            'VARCHAR(100)',
            'YES',
            '',
            'NULL',
            'State or district name; LIKE-matched',
          ),
          schemaRow('target_season', 'VARCHAR(30)', 'YES', '', 'NULL', 'KHARIF | RABI | ZAID'),
          schemaRow(
            'target_soil_type',
            'VARCHAR(50)',
            'YES',
            '',
            'NULL',
            'Matches soil_profiles.soil_type',
          ),
          schemaRow('published', 'TINYINT(1)', 'NO', '', '1', '0 = soft-deleted / draft'),
          schemaRow('created_at', 'DATETIME', 'NO', '', 'CURRENT_TIMESTAMP', 'Immutable timestamp'),
        ]),

        ...spacer(1),
        para([
          tb('Indexes: '),
          tm('IDX(published, severity)'),
          t(', '),
          tm('IDX(advisory_type)'),
          t(', '),
          tm('IDX(crop_id, published)'),
          t(', '),
          tm('IDX(target_region)'),
        ]),
        note(
          'published = 0 is used instead of DELETE so that alerts referencing the advisory remain consistent.',
          C.amberBg,
          C.amber,
        ),

        // ── 3.6 advisory_feedback ─────────────────────────────────────────────
        ...spacer(1),
        heading2('3.6  advisory_feedback'),
        para([
          t('Captures farmer ratings and comments on advisories. The '),
          tm('UNIQUE(advisory_id, farmer_id)'),
          t(' constraint prevents duplicate votes. Average rating can be computed with a simple '),
          tm('AVG(rating)'),
          t(' GROUP BY.'),
        ]),
        ...spacer(1),

        makeTable(COL_SCHEMA_H, COL_SCHEMA, [
          schemaRow('id', 'BIGINT UNSIGNED', 'NO', 'PK', 'AUTO_INCREMENT', '', true),
          schemaRow(
            'advisory_id',
            'BIGINT UNSIGNED',
            'NO',
            'FK',
            '',
            'References advisories(id); CASCADE DELETE',
          ),
          schemaRow(
            'farmer_id',
            'BIGINT UNSIGNED',
            'NO',
            'FK',
            '',
            'References users(id); CASCADE DELETE',
          ),
          schemaRow('rating', 'TINYINT UNSIGNED', 'NO', '', '', '1–5 star rating'),
          schemaRow('comment', 'VARCHAR(1000)', 'YES', '', 'NULL', 'Optional written feedback'),
          schemaRow('created_at', 'DATETIME', 'NO', '', 'CURRENT_TIMESTAMP', ''),
        ]),

        ...spacer(1),
        para([
          tb('Constraint: '),
          tm('UNIQUE(advisory_id, farmer_id)'),
          t(' — one rating per farmer per advisory'),
        ]),

        // ── 3.7 weather_snapshots ─────────────────────────────────────────────
        ...spacer(1),
        heading2('3.7  weather_snapshots'),
        para([
          t('Caches weather API responses keyed by '),
          tm('(district, state, snapshot_date)'),
          t(
            '. The advisory rule engine reads this table rather than calling the external API on every recommendation request, improving latency and reducing API quota consumption. Stale snapshots (> 24h old) are refreshed by a ',
          ),
          tm('@Scheduled'),
          t(' background job.'),
        ]),
        ...spacer(1),

        makeTable(COL_SCHEMA_H, COL_SCHEMA, [
          schemaRow('id', 'BIGINT UNSIGNED', 'NO', 'PK', 'AUTO_INCREMENT', '', true),
          schemaRow('district', 'VARCHAR(100)', 'NO', '', '', 'Lowercase-normalised district name'),
          schemaRow('state', 'VARCHAR(100)', 'NO', '', '', ''),
          schemaRow('snapshot_date', 'DATE', 'NO', '', '', 'Date the weather data was recorded'),
          schemaRow('temperature_celsius', 'DECIMAL(5,2)', 'NO', '', '', 'Current temperature'),
          schemaRow('feels_like_celsius', 'DECIMAL(5,2)', 'YES', '', 'NULL', ''),
          schemaRow('humidity_percent', 'TINYINT UNSIGNED', 'NO', '', '', '0–100'),
          schemaRow('rainfall_mm', 'DECIMAL(7,2)', 'NO', '', '0.00', 'Rainfall in last 24h'),
          schemaRow('wind_speed_kmh', 'DECIMAL(6,2)', 'YES', '', 'NULL', ''),
          schemaRow(
            'weather_condition',
            'VARCHAR(30)',
            'NO',
            '',
            '',
            'SUNNY | RAINY | PARTLY_CLOUDY | etc.',
          ),
          schemaRow('season', 'VARCHAR(20)', 'NO', '', '', 'Derived: KHARIF | RABI | ZAID'),
          schemaRow(
            'forecast_summary',
            'TEXT',
            'YES',
            '',
            'NULL',
            '3-day plain-text forecast from provider',
          ),
          schemaRow('data_source', 'VARCHAR(30)', 'NO', '', "'MOCK'", 'MOCK | OPENWEATHER | IMD'),
          schemaRow('created_at', 'DATETIME', 'NO', '', 'CURRENT_TIMESTAMP', ''),
        ]),

        ...spacer(1),
        para([
          tb('Unique index: '),
          tm('UQ(district, state, snapshot_date)'),
          t(' — one snapshot per location per day'),
        ]),

        // ── 3.8 market_prices ─────────────────────────────────────────────────
        ...spacer(1),
        heading2('3.8  market_prices'),
        para([
          t(
            'Stores daily mandi (wholesale market) prices per crop per market. Each row is one crop × market × date observation. The ',
          ),
          tm('trend'),
          t(
            ' column is computed at INSERT time by comparing the new modal price against the previous record for the same crop+market pair.',
          ),
        ]),
        ...spacer(1),

        makeTable(COL_SCHEMA_H, COL_SCHEMA, [
          schemaRow('id', 'BIGINT UNSIGNED', 'NO', 'PK', 'AUTO_INCREMENT', '', true),
          schemaRow(
            'crop_id',
            'BIGINT UNSIGNED',
            'NO',
            'FK',
            '',
            'References crops(id); DELETE RESTRICT',
          ),
          schemaRow('market_name', 'VARCHAR(100)', 'NO', '', '', 'e.g. "Azadpur Mandi"'),
          schemaRow('district', 'VARCHAR(100)', 'NO', '', '', 'Market district'),
          schemaRow('state', 'VARCHAR(100)', 'NO', '', '', 'Market state'),
          schemaRow(
            'min_price_per_quintal',
            'DECIMAL(10,2)',
            'NO',
            '',
            '',
            'Lowest transaction price of the day',
          ),
          schemaRow(
            'max_price_per_quintal',
            'DECIMAL(10,2)',
            'NO',
            '',
            '',
            'Highest transaction price',
          ),
          schemaRow(
            'modal_price_per_quintal',
            'DECIMAL(10,2)',
            'NO',
            '',
            '',
            'Most common transaction price (used for charts)',
          ),
          schemaRow('price_date', 'DATE', 'NO', '', '', 'Date the price was recorded'),
          schemaRow('unit', 'VARCHAR(20)', 'NO', '', "'QUINTAL'", 'Unit of measure'),
          schemaRow(
            'trend',
            "ENUM('RISING','FALLING','STABLE')",
            'NO',
            '',
            "'STABLE'",
            'vs. previous day same market',
          ),
          schemaRow('data_source', 'VARCHAR(50)', 'NO', '', "'MOCK'", 'MANUAL | AGMARKNET | MOCK'),
          schemaRow('created_at', 'DATETIME', 'NO', '', 'CURRENT_TIMESTAMP', ''),
        ]),

        ...spacer(1),
        para([
          tb('Indexes: '),
          tm('IDX(crop_id, market_name)'),
          t(', '),
          tm('IDX(price_date)'),
          t(', '),
          tm('UQ(crop_id, market_name, price_date)'),
          t(' — prevents duplicate daily entries'),
        ]),

        // ── 3.9 alerts ────────────────────────────────────────────────────────
        ...spacer(1),
        heading2('3.9  alerts'),
        para([
          t(
            'Notification delivery log. Each row represents one advisory being delivered to one farmer via one channel. Decoupling delivery from the advisory itself means re-sends, multiple channels, and read-receipts can be managed independently. A scheduler queries undelivered alerts and dispatches them.',
          ),
        ]),
        ...spacer(1),

        makeTable(COL_SCHEMA_H, COL_SCHEMA, [
          schemaRow('id', 'BIGINT UNSIGNED', 'NO', 'PK', 'AUTO_INCREMENT', '', true),
          schemaRow(
            'farmer_id',
            'BIGINT UNSIGNED',
            'NO',
            'FK',
            '',
            'References users(id); target farmer',
          ),
          schemaRow('advisory_id', 'BIGINT UNSIGNED', 'NO', 'FK', '', 'References advisories(id)'),
          schemaRow(
            'channel',
            "ENUM('EMAIL','SMS','PUSH','IN_APP')",
            'NO',
            '',
            "'IN_APP'",
            'Delivery mechanism',
          ),
          schemaRow(
            'status',
            "ENUM('PENDING','SENT','FAILED','READ')",
            'NO',
            '',
            "'PENDING'",
            'Delivery lifecycle',
          ),
          schemaRow('sent_at', 'DATETIME', 'YES', '', 'NULL', 'Timestamp of successful dispatch'),
          schemaRow(
            'read_at',
            'DATETIME',
            'YES',
            '',
            'NULL',
            'Timestamp farmer opened/acknowledged',
          ),
          schemaRow(
            'error_message',
            'VARCHAR(500)',
            'YES',
            '',
            'NULL',
            'Populated on FAILED status for debugging',
          ),
          schemaRow('created_at', 'DATETIME', 'NO', '', 'CURRENT_TIMESTAMP', ''),
        ]),

        ...spacer(1),
        para([
          tb('Indexes: '),
          tm('IDX(farmer_id, status)'),
          t(' — fast unread count queries'),
          t(';  '),
          tm('IDX(advisory_id)'),
          t(';  '),
          tm('IDX(status, sent_at)'),
          t(' — scheduler pickup'),
        ]),

        // ══════════════════════════════════════════════════════════════════════
        // SECTION 4 — NORMALIZATION
        // ══════════════════════════════════════════════════════════════════════
        heading1('4. Normalization Analysis'),

        para([
          t('The schema is designed to satisfy '),
          tb('Third Normal Form (3NF)'),
          t(' with two deliberate, documented exceptions described below.'),
        ]),
        ...spacer(1),

        heading2('4.1 First Normal Form (1NF)'),
        para([t('All tables satisfy 1NF:')]),
        bullet('Every column holds atomic, single-valued data.'),
        bullet(
          'Each table has a declared primary key (surrogate BIGINT UNSIGNED with AUTO_INCREMENT).',
        ),
        bullet('No repeating groups or arrays exist within rows.'),
        ...spacer(1),
        note(
          'Exception — crops.suitable_soil_types stores a comma-separated list (e.g. "LOAMY,SANDY"). This violates strict 1NF. Justification: see Section 4.4.',
          C.amberBg,
          C.amber,
        ),

        heading2('4.2 Second Normal Form (2NF)'),
        para([
          t(
            'All non-key columns depend on the entire primary key (all PKs are single-column surrogates, so 2NF is trivially satisfied for all tables). The only composite-key constraint is the ',
          ),
          tm('UNIQUE(advisory_id, farmer_id)'),
          t(' index on '),
          tm('advisory_feedback'),
          t(
            ', which is a uniqueness constraint, not a composite PK — so partial dependency cannot arise.',
          ),
        ]),

        heading2('4.3 Third Normal Form (3NF)'),
        para([t('No transitive functional dependencies exist:')]),
        bullet(
          'crops — all attributes (min_temperature, season, duration_days) describe the crop directly; none derive from another non-key column.',
        ),
        bullet(
          'farmer_crops — district and state describe the physical field, not the farmer or crop.',
        ),
        bullet(
          'market_prices — market_name, district, state are properties of the market observation; trend is computed from modal_price_per_quintal vs. the prior row, but is stored (intentional denorm — see 4.4).',
        ),
        bullet(
          'advisories — target_region, target_season, target_soil_type directly qualify the advisory, not each other.',
        ),
        ...spacer(1),

        heading2('4.4 Documented Denormalizations'),
        para([
          t('Two deliberate deviations from strict 3NF are documented below with justification:'),
        ]),
        ...spacer(1),

        makeTable(
          ['#', 'Table · Column', 'Violation', 'Justification'],
          [400, 2200, 2600, 4160],
          [
            [
              '1',
              'crops.suitable_soil_types\n(VARCHAR comma-list)',
              '1NF — multi-value in one column',
              "A crop_soils junction table would require a JOIN on every recommendation request. The rule engine queries this with LIKE (e.g. LIKE '%LOAMY%'). The list is short (≤ 6 values), rarely changes, and is only read, never individually queried. The performance gain outweighs the normalization cost.",
            ],
            [
              '2',
              'market_prices.trend\n(ENUM RISING/FALLING/STABLE)',
              '3NF — trend is derivable from current vs. previous modal_price_per_quintal',
              'Re-computing trend at query time requires a correlated subquery or window function on a potentially large table. Storing it at INSERT time (O(1) lookup) makes the 30-day chart and mandi card renders significantly faster with no data integrity risk since the value is immutable after insert.',
            ],
          ],
        ),

        // ══════════════════════════════════════════════════════════════════════
        // SECTION 5 — DDL
        // ══════════════════════════════════════════════════════════════════════
        heading1('5. Full DDL (MySQL 8.x)'),

        para([
          t(
            'The complete CREATE TABLE statements with all constraints, indexes, and foreign keys:',
          ),
        ]),
        ...spacer(1),

        // DDL code block as dark table
        relBox([
          'CREATE DATABASE IF NOT EXISTS farmer_advisory_db',
          '  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;',
          'USE farmer_advisory_db;',
          '',
          '-- 1. users',
          'CREATE TABLE users (',
          '  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,',
          '  email         VARCHAR(100)    NOT NULL,',
          '  password_hash VARCHAR(255)    NOT NULL,',
          '  full_name     VARCHAR(100)    NOT NULL,',
          '  phone         VARCHAR(15),',
          "  role          ENUM('FARMER','EXPERT','ADMIN') NOT NULL DEFAULT 'FARMER',",
          "  status        ENUM('ACTIVE','INACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',",
          '  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,',
          '  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,',
          '  PRIMARY KEY (id),',
          '  UNIQUE KEY uq_users_email (email),',
          '  KEY idx_users_role (role),',
          '  KEY idx_users_status (status)',
          ') ENGINE=InnoDB;',
          '',
          '-- 2. crops',
          'CREATE TABLE crops (',
          '  id                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,',
          '  name                 VARCHAR(100)   NOT NULL,',
          '  local_name           VARCHAR(100),',
          "  season               ENUM('KHARIF','RABI','ZAID','PERENNIAL') NOT NULL,",
          "  crop_type            ENUM('CEREAL','PULSE','OILSEED','VEGETABLE',",
          "                            'FRUIT','SPICE','CASH_CROP','FODDER') NOT NULL,",
          '  description          TEXT,',
          '  min_temperature      DECIMAL(5,2)   NOT NULL,',
          '  max_temperature      DECIMAL(5,2)   NOT NULL,',
          '  min_rainfall         DECIMAL(8,2)   NOT NULL,',
          '  max_rainfall         DECIMAL(8,2)   NOT NULL,',
          '  suitable_soil_types  VARCHAR(100)   NOT NULL,',
          '  duration_days        SMALLINT UNSIGNED NOT NULL,',
          '  states_grown         VARCHAR(500),',
          '  active               TINYINT(1)     NOT NULL DEFAULT 1,',
          '  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,',
          '  updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,',
          '  PRIMARY KEY (id),',
          '  UNIQUE KEY uq_crops_name (name),',
          '  KEY idx_crops_season (season)',
          ') ENGINE=InnoDB;',
          '',
          '-- 3. farmer_crops',
          'CREATE TABLE farmer_crops (',
          '  id                    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,',
          '  farmer_id             BIGINT UNSIGNED NOT NULL,',
          '  crop_id               BIGINT UNSIGNED NOT NULL,',
          '  sowing_date           DATE           NOT NULL,',
          '  expected_harvest_date DATE,',
          '  land_area_acres       DECIMAL(7,3)   NOT NULL,',
          '  district              VARCHAR(100)   NOT NULL,',
          '  state                 VARCHAR(100)   NOT NULL,',
          '  soil_type             VARCHAR(50),',
          "  status  ENUM('GROWING','HARVESTED','FAILED','ABANDONED') NOT NULL DEFAULT 'GROWING',",
          '  notes                 VARCHAR(500),',
          '  created_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,',
          '  PRIMARY KEY (id),',
          '  KEY idx_fc_farmer (farmer_id),',
          '  KEY idx_fc_crop (crop_id),',
          '  KEY idx_fc_farmer_status (farmer_id, status),',
          '  CONSTRAINT fk_fc_farmer FOREIGN KEY (farmer_id) REFERENCES users(id),',
          '  CONSTRAINT fk_fc_crop   FOREIGN KEY (crop_id)   REFERENCES crops(id)',
          ') ENGINE=InnoDB;',
          '',
          '-- 4. soil_profiles',
          'CREATE TABLE soil_profiles (',
          '  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,',
          '  farmer_id         BIGINT UNSIGNED NOT NULL,',
          '  field_name        VARCHAR(100)   NOT NULL,',
          '  district          VARCHAR(100)   NOT NULL,',
          '  state             VARCHAR(100)   NOT NULL,',
          '  soil_type         VARCHAR(50)    NOT NULL,',
          '  ph_level          DECIMAL(4,2),',
          '  nitrogen_ppm      DECIMAL(8,2),',
          '  phosphorus_ppm    DECIMAL(8,2),',
          '  potassium_ppm     DECIMAL(8,2),',
          '  organic_matter_pct DECIMAL(5,2),',
          '  last_tested_date  DATE,',
          '  notes             TEXT,',
          '  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,',
          '  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,',
          '  PRIMARY KEY (id),',
          '  KEY idx_sp_farmer (farmer_id),',
          '  CONSTRAINT fk_sp_farmer FOREIGN KEY (farmer_id) REFERENCES users(id)',
          ') ENGINE=InnoDB;',
          '',
          '-- 5. advisories',
          'CREATE TABLE advisories (',
          '  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,',
          '  expert_id         BIGINT UNSIGNED,',
          '  crop_id           BIGINT UNSIGNED,',
          '  title             VARCHAR(200)   NOT NULL,',
          '  content           TEXT           NOT NULL,',
          "  advisory_type     ENUM('PEST_DISEASE','WEATHER_ALERT','SOWING_RECOMMENDATION',",
          "                         'IRRIGATION','FERTILIZER','HARVEST','MARKET','GENERAL')",
          "                    NOT NULL DEFAULT 'GENERAL',",
          "  severity          ENUM('LOW','MEDIUM','HIGH','CRITICAL') NOT NULL DEFAULT 'LOW',",
          '  target_region     VARCHAR(100),',
          '  target_season     VARCHAR(30),',
          '  target_soil_type  VARCHAR(50),',
          '  published         TINYINT(1) NOT NULL DEFAULT 1,',
          '  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,',
          '  PRIMARY KEY (id),',
          '  KEY idx_adv_published_sev (published, severity),',
          '  KEY idx_adv_type (advisory_type),',
          '  KEY idx_adv_crop (crop_id),',
          '  KEY idx_adv_region (target_region),',
          '  CONSTRAINT fk_adv_expert FOREIGN KEY (expert_id) REFERENCES users(id),',
          '  CONSTRAINT fk_adv_crop   FOREIGN KEY (crop_id)   REFERENCES crops(id)',
          ') ENGINE=InnoDB;',
          '',
          '-- 6. advisory_feedback',
          'CREATE TABLE advisory_feedback (',
          '  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,',
          '  advisory_id  BIGINT UNSIGNED NOT NULL,',
          '  farmer_id    BIGINT UNSIGNED NOT NULL,',
          '  rating       TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),',
          '  comment      VARCHAR(1000),',
          '  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,',
          '  PRIMARY KEY (id),',
          '  UNIQUE KEY uq_feedback (advisory_id, farmer_id),',
          '  CONSTRAINT fk_fb_advisory FOREIGN KEY (advisory_id) REFERENCES advisories(id) ON DELETE CASCADE,',
          '  CONSTRAINT fk_fb_farmer   FOREIGN KEY (farmer_id)   REFERENCES users(id) ON DELETE CASCADE',
          ') ENGINE=InnoDB;',
          '',
          '-- 7. weather_snapshots',
          'CREATE TABLE weather_snapshots (',
          '  id                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,',
          '  district             VARCHAR(100)   NOT NULL,',
          '  state                VARCHAR(100)   NOT NULL,',
          '  snapshot_date        DATE           NOT NULL,',
          '  temperature_celsius  DECIMAL(5,2)   NOT NULL,',
          '  feels_like_celsius   DECIMAL(5,2),',
          '  humidity_percent     TINYINT UNSIGNED NOT NULL,',
          '  rainfall_mm          DECIMAL(7,2)   NOT NULL DEFAULT 0.00,',
          '  wind_speed_kmh       DECIMAL(6,2),',
          '  weather_condition    VARCHAR(30)    NOT NULL,',
          '  season               VARCHAR(20)    NOT NULL,',
          '  forecast_summary     TEXT,',
          "  data_source          VARCHAR(30)    NOT NULL DEFAULT 'MOCK',",
          '  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,',
          '  PRIMARY KEY (id),',
          '  UNIQUE KEY uq_weather (district, state, snapshot_date)',
          ') ENGINE=InnoDB;',
          '',
          '-- 8. market_prices',
          'CREATE TABLE market_prices (',
          '  id                       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,',
          '  crop_id                  BIGINT UNSIGNED NOT NULL,',
          '  market_name              VARCHAR(100)   NOT NULL,',
          '  district                 VARCHAR(100)   NOT NULL,',
          '  state                    VARCHAR(100)   NOT NULL,',
          '  min_price_per_quintal    DECIMAL(10,2)  NOT NULL,',
          '  max_price_per_quintal    DECIMAL(10,2)  NOT NULL,',
          '  modal_price_per_quintal  DECIMAL(10,2)  NOT NULL,',
          '  price_date               DATE           NOT NULL,',
          "  unit                     VARCHAR(20)    NOT NULL DEFAULT 'QUINTAL',",
          "  trend  ENUM('RISING','FALLING','STABLE') NOT NULL DEFAULT 'STABLE',",
          "  data_source              VARCHAR(50)    NOT NULL DEFAULT 'MOCK',",
          '  created_at               DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,',
          '  PRIMARY KEY (id),',
          '  UNIQUE KEY uq_mp_crop_market_date (crop_id, market_name, price_date),',
          '  KEY idx_mp_crop_market (crop_id, market_name),',
          '  KEY idx_mp_date (price_date),',
          '  CONSTRAINT fk_mp_crop FOREIGN KEY (crop_id) REFERENCES crops(id)',
          ') ENGINE=InnoDB;',
          '',
          '-- 9. alerts',
          'CREATE TABLE alerts (',
          '  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,',
          '  farmer_id     BIGINT UNSIGNED NOT NULL,',
          '  advisory_id   BIGINT UNSIGNED NOT NULL,',
          "  channel       ENUM('EMAIL','SMS','PUSH','IN_APP') NOT NULL DEFAULT 'IN_APP',",
          "  status        ENUM('PENDING','SENT','FAILED','READ') NOT NULL DEFAULT 'PENDING',",
          '  sent_at       DATETIME,',
          '  read_at       DATETIME,',
          '  error_message VARCHAR(500),',
          '  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,',
          '  PRIMARY KEY (id),',
          '  KEY idx_alerts_farmer_status (farmer_id, status),',
          '  KEY idx_alerts_advisory (advisory_id),',
          '  KEY idx_alerts_status_sent (status, sent_at),',
          '  CONSTRAINT fk_alert_farmer   FOREIGN KEY (farmer_id)   REFERENCES users(id),',
          '  CONSTRAINT fk_alert_advisory FOREIGN KEY (advisory_id) REFERENCES advisories(id)',
          ') ENGINE=InnoDB;',
        ]),

        // ══════════════════════════════════════════════════════════════════════
        // SECTION 6 — KEY QUERIES
        // ══════════════════════════════════════════════════════════════════════
        heading1('6. Key Query Examples'),

        heading2('6.1 Fetch relevant advisories for a farmer (region + season + crop)'),
        relBox([
          'SELECT a.*',
          'FROM   advisories a',
          'WHERE  a.published = 1',
          "  AND (a.target_region IS NULL OR LOWER(a.target_region) LIKE LOWER('%Telangana%'))",
          "  AND (a.target_season IS NULL OR a.target_season = 'KHARIF')",
          '  AND (a.crop_id IS NULL OR a.crop_id = 3)',
          'ORDER BY a.severity DESC, a.created_at DESC;',
        ]),

        heading2("6.2 Today's market prices for a crop"),
        relBox([
          'SELECT mp.*, c.name AS crop_name',
          'FROM   market_prices mp',
          'JOIN   crops c ON c.id = mp.crop_id',
          'WHERE  mp.crop_id = ?',
          '  AND  mp.price_date = CURDATE()',
          'ORDER BY mp.modal_price_per_quintal DESC;',
        ]),

        heading2('6.3 Unread alert count per farmer'),
        relBox([
          'SELECT farmer_id, COUNT(*) AS unread_count',
          'FROM   alerts',
          "WHERE  status IN ('PENDING', 'SENT')",
          '  AND  read_at IS NULL',
          'GROUP BY farmer_id;',
        ]),

        heading2('6.4 Average advisory rating'),
        relBox([
          'SELECT advisory_id,',
          '       COUNT(*)        AS total_ratings,',
          '       AVG(rating)     AS avg_rating,',
          '       MIN(rating)     AS min_rating,',
          '       MAX(rating)     AS max_rating',
          'FROM   advisory_feedback',
          'GROUP BY advisory_id',
          'HAVING total_ratings >= 5',
          'ORDER BY avg_rating DESC;',
        ]),

        // ══════════════════════════════════════════════════════════════════════
        // SECTION 7 — SUMMARY
        // ══════════════════════════════════════════════════════════════════════
        heading1('7. Summary'),

        makeTable(
          ['Table', 'Rows (est.)', 'Growth Pattern', 'Archival Strategy'],
          [2000, 1400, 2800, 3160],
          [
            ['users', '10K–100K', 'Slow, append-only', 'Status = INACTIVE; never delete'],
            ['crops', '200–500', 'Infrequent; managed', 'active = 0 soft-delete'],
            [
              'farmer_crops',
              '50K–500K',
              'Seasonal spikes at sowing',
              'Partition by year after 2M rows',
            ],
            ['soil_profiles', '10K–50K', 'Slow; per-field updates', 'Retain indefinitely (audit)'],
            ['advisories', '5K–50K', 'Expert-driven + AI bursts', 'published = 0 soft-delete'],
            [
              'advisory_feedback',
              '20K–200K',
              'User engagement-driven',
              'Retain; aggregate into summary table at scale',
            ],
            [
              'weather_snapshots',
              '365 × #cities',
              'Daily per monitored district',
              'Purge > 90 days; keep monthly summaries',
            ],
            [
              'market_prices',
              '365 × #markets',
              'Daily per mandi per crop',
              'Partition by price_date; archive > 2 years',
            ],
            [
              'alerts',
              'High volume',
              'One per farmer per advisory',
              'Archive READ alerts after 30 days',
            ],
          ],
        ),

        ...spacer(1),
        note(
          'Recommended MySQL version: 8.0.28+ for full JSON support, window functions (LAG/LEAD for trend computation), and native UUID type if migrating from BIGINT PKs in future.',
          C.greenBg,
          C.green,
        ),
        ...spacer(2),

        new Paragraph({
          children: [
            new TextRun({
              text: 'End of Document — KisanSathi Farmer Advisory System',
              font: 'Arial',
              size: 18,
              italics: true,
              color: C.muted,
            }),
          ],
          alignment: AlignmentType.CENTER,
          spacing: { before: 240, after: 0 },
          border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.border, space: 8 } },
        }),
      ],
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync('/home/claude/KisanSathi_MySQL_Schema.docx', buf);
  console.log('Done');
});
