import { knxService } from '../services/knx.service';
import fs from 'fs';
import path from 'path';
import archiver from 'archiver';

export function generateKNXProj(): Promise<string> {
  return new Promise((resolve, reject) => {
    const zones = knxService.getZones();

    // Créer le dossier exports s'il n'existe pas
    const exportsDir = path.join(__dirname, '../../exports');
    if (!fs.existsSync(exportsDir)) {
      fs.mkdirSync(exportsDir, { recursive: true });
    }

    const filename = `SmartUsine_Project.knxproj`;
    const filepath = path.join(exportsDir, filename);

    // Créer l'archive ZIP (.knxproj est un fichier ZIP)
    const output = fs.createWriteStream(filepath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      console.log(`✅ KNX Project créé: ${filepath} (${archive.pointer()} bytes)`);
      resolve(filepath);
    });

    archive.on('error', (err) => {
      reject(err);
    });

    archive.pipe(output);

    // Fichier principal du projet - 0.xml
    const projectXml = generateProjectXml(zones);
    archive.append(projectXml, { name: '0.xml' });

    // Fichier des adresses de groupe
    const groupAddressXml = generateGroupAddressXml(zones);
    archive.append(groupAddressXml, { name: 'P-SMARTUSINE/0.xml' });

    archive.finalize();
  });
}

function generateProjectXml(zones: any[]): string {
  let roomsXml = '';
  zones.forEach((zone, index) => {
    roomsXml += `              <Space Id="P-01-S0-0-${index}" Type="Room" Name="${escapeXml(zone.name)}" />\n`;
  });

  let switchGa = '';
  zones.forEach((zone, index) => {
    switchGa += `                <GroupAddress Id="P-01-GA-${index}-sw" Address="${256 + index}" Name="${escapeXml(zone.name)} (Switch)" />\n`;
  });

  let dimGa = '';
  zones.filter(z => z.type === 'dimmable').forEach((zone, index) => {
    dimGa += `                <GroupAddress Id="P-01-GA-${index}-dim" Address="${512 + index}" Name="${escapeXml(zone.name)} (Dimming)" />\n`;
  });

  return `<?xml version="1.0" encoding="utf-8"?>
<KNX xmlns="http://knx.org/xml/project/20" CreatedBy="SmartUsine" ToolVersion="1.0">
  <Project Id="P-SMARTUSINE">
    <ProjectInformation Name="Smart Usine Project" Comment="Projet exporté depuis Smart Usine PWA - ${new Date().toISOString()}" />
    <Installations>
      <Installation InstallationId="I-1" Name="Usine Installation">
        <Topology>
          <Area Id="P-01-0" Address="1" Name="Backbone">
            <Line Id="P-01-0-0" Address="1" Name="Main Line" />
          </Area>
        </Topology>
        <Locations>
          <Space Id="P-01-S0" Type="Building" Name="Usine Principale">
            <Space Id="P-01-S0-0" Type="Floor" Name="Rez-de-chaussée">
${roomsXml}            </Space>
          </Space>
        </Locations>
        <GroupAddresses>
          <GroupRanges>
            <GroupRange Id="P-01-R0" Name="Eclairage" RangeStart="0" RangeEnd="2047">
              <GroupRange Id="P-01-R0-1" Name="Switch (On/Off)" RangeStart="256" RangeEnd="511">
${switchGa}              </GroupRange>
              <GroupRange Id="P-01-R0-2" Name="Dimming" RangeStart="512" RangeEnd="767">
${dimGa}              </GroupRange>
            </GroupRange>
          </GroupRanges>
        </GroupAddresses>
      </Installation>
    </Installations>
  </Project>
</KNX>`;
}

function generateGroupAddressXml(zones: any[]): string {
  let addresses = '';

  zones.forEach((zone, index) => {
    addresses += `  <GroupAddress Id="GA-${index}-sw" Address="${256 + index}" Name="${escapeXml(zone.name)} (Switch)" DatapointType="DPST-1-1" />\n`;
  });

  zones.filter(z => z.type === 'dimmable').forEach((zone, index) => {
    addresses += `  <GroupAddress Id="GA-${index}-dim" Address="${512 + index}" Name="${escapeXml(zone.name)} (Dimming)" DatapointType="DPST-5-1" />\n`;
  });

  return `<?xml version="1.0" encoding="utf-8"?>
<GroupAddressExport xmlns="http://knx.org/xml/ga-export/01">
${addresses}</GroupAddressExport>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Compatibilité avec l'ancienne fonction
export function generateETSXml(): string {
  const zones = knxService.getZones();
  const exportsDir = path.join(__dirname, '../../exports');
  if (!fs.existsSync(exportsDir)) {
    fs.mkdirSync(exportsDir, { recursive: true });
  }
  const filepath = path.join(exportsDir, 'ets_project_import.xml');
  fs.writeFileSync(filepath, generateProjectXml(zones), 'utf-8');
  return filepath;
}
