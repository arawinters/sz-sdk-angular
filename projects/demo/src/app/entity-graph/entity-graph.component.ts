import {
  Component, Input, OnChanges, SimpleChanges, ElementRef,
  ViewChild, AfterViewInit, inject, OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SzEngineService } from 'sz-sdk';
import * as d3 from 'd3';

interface GraphNode extends d3.SimulationNodeDatum {
  id: number;
  name: string;
  isFocus: boolean;
  recordCount: number;
  linkCount: number;
}

interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  matchKey: string;
  matchLevel: string;
}

@Component({
  selector: 'app-entity-graph',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="graph-container" #graphContainer>
      <div class="graph-loading" *ngIf="loading">Loading network...</div>
      <div class="graph-error" *ngIf="error">{{ error }}</div>
      <svg #graphSvg></svg>
      <div class="graph-legend">
        <span class="legend-item focus"><span class="legend-dot"></span> Focus entity</span>
        <span class="legend-item related"><span class="legend-dot"></span> Related</span>
        <span class="legend-line">&#8212; Relationship</span>
      </div>
    </div>
  `,
  styles: [`
    .graph-container {
      position: relative;
      background: #f8fafc;
      border-radius: 6px;
      overflow: hidden;
      min-height: 350px;
    }
    svg { width: 100%; height: 350px; display: block; }
    .graph-loading, .graph-error {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: #888;
      font-size: 14px;
    }
    .graph-error { color: #c53030; }
    .graph-legend {
      position: absolute;
      bottom: 8px;
      left: 12px;
      display: flex;
      gap: 14px;
      font-size: 11px;
      color: #666;
    }
    .legend-item { display: flex; align-items: center; gap: 4px; }
    .legend-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      display: inline-block;
    }
    .legend-item.focus .legend-dot { background: #2b6cb0; }
    .legend-item.related .legend-dot { background: #68d391; }
    .legend-line { color: #999; }
  `],
})
export class EntityGraphComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() entityId!: number;
  @ViewChild('graphSvg') svgRef!: ElementRef<SVGSVGElement>;
  @ViewChild('graphContainer') containerRef!: ElementRef<HTMLDivElement>;

  private engine = inject(SzEngineService);
  private router = inject(Router);
  private simulation: d3.Simulation<GraphNode, GraphLink> | null = null;

  loading = false;
  error = '';

  ngAfterViewInit() {
    if (this.entityId) this.loadNetwork();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['entityId'] && !changes['entityId'].firstChange) {
      this.loadNetwork();
    }
  }

  ngOnDestroy() {
    this.simulation?.stop();
  }

  private loadNetwork() {
    this.loading = true;
    this.error = '';
    this.engine.findNetwork({
      entityIds: [this.entityId],
      maxDegrees: 2,
      buildOutDegree: 1,
      maxEntities: 30,
    }).subscribe({
      next: (data: any) => {
        this.loading = false;
        this.buildGraph(data);
      },
      error: (err: any) => {
        this.loading = false;
        this.error = err.message ?? 'Failed to load network';
      },
    });
  }

  private buildGraph(data: any) {
    const entities = data.ENTITY_PATHS?.[0]?.ENTITIES ?? [];
    const entityDetails = data.ENTITIES ?? [];

    // Build node map from detailed entities
    const nodeMap = new Map<number, GraphNode>();
    for (const ed of entityDetails) {
      const ent = ed.RESOLVED_ENTITY ?? ed;
      const id = ent.ENTITY_ID;
      nodeMap.set(id, {
        id,
        name: ent.ENTITY_NAME ?? `Entity ${id}`,
        isFocus: id === this.entityId,
        recordCount: (ent.RECORDS ?? ent.RECORD_SUMMARY ?? []).length,
        linkCount: 0,
      });
    }

    // Also add entities from paths that might not be in details
    for (const e of entities) {
      if (!nodeMap.has(e)) {
        nodeMap.set(e, {
          id: e,
          name: `Entity ${e}`,
          isFocus: e === this.entityId,
          recordCount: 0,
          linkCount: 0,
        });
      }
    }

    // Build links from ENTITY_PATHS
    const links: GraphLink[] = [];
    const paths = data.ENTITY_PATHS ?? [];
    for (const path of paths) {
      const pathEntities: number[] = path.ENTITIES ?? [];
      for (let i = 0; i < pathEntities.length - 1; i++) {
        const src = pathEntities[i];
        const tgt = pathEntities[i + 1];
        if (src !== tgt) {
          links.push({
            source: nodeMap.get(src)!,
            target: nodeMap.get(tgt)!,
            matchKey: '',
            matchLevel: 'POSSIBLY_RELATED',
          });
        }
      }
    }

    // Also extract links from ENTITY_NETWORK_LINKS if available
    const networkLinks = data.ENTITY_NETWORK_LINKS ?? [];
    const linkSet = new Set(links.map(l =>
      `${(l.source as GraphNode).id}-${(l.target as GraphNode).id}`
    ));
    for (const nl of networkLinks) {
      const src = nl.MIN_ENTITY_ID ?? nl.ENTITY_ID_1;
      const tgt = nl.MAX_ENTITY_ID ?? nl.ENTITY_ID_2;
      const key = `${src}-${tgt}`;
      const keyRev = `${tgt}-${src}`;
      if (!linkSet.has(key) && !linkSet.has(keyRev) && nodeMap.has(src) && nodeMap.has(tgt)) {
        links.push({
          source: nodeMap.get(src)!,
          target: nodeMap.get(tgt)!,
          matchKey: nl.MATCH_KEY ?? '',
          matchLevel: nl.MATCH_LEVEL_CODE ?? '',
        });
        linkSet.add(key);
      }
    }

    const nodes = [...nodeMap.values()];
    if (nodes.length === 0) return;

    // Count links per node
    for (const node of nodes) node.linkCount = 0;
    for (const link of links) {
      const src = link.source as GraphNode;
      const tgt = link.target as GraphNode;
      src.linkCount++;
      tgt.linkCount++;
    }

    this.renderGraph(nodes, links);
  }

  private renderGraph(nodes: GraphNode[], links: GraphLink[]) {
    const svg = d3.select(this.svgRef.nativeElement);
    svg.selectAll('*').remove();

    const container = this.containerRef.nativeElement;
    const width = container.clientWidth || 800;
    const height = 350;

    svg.attr('viewBox', `0 0 ${width} ${height}`);

    // Zoom
    const g = svg.append('g');
    svg.call(
      d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.3, 4])
        .on('zoom', (event) => g.attr('transform', event.transform))
    );

    this.simulation?.stop();
    this.simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(35));

    // Links
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#cbd5e0')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', (d) => d.matchLevel === 'POSSIBLY_RELATED' ? '4,3' : 'none');

    // Link labels
    const linkLabel = g.append('g')
      .selectAll('text')
      .data(links.filter(l => l.matchKey))
      .join('text')
      .attr('font-size', 9)
      .attr('fill', '#999')
      .attr('text-anchor', 'middle')
      .text(d => d.matchKey);

    // Node groups
    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('cursor', 'pointer')
      .on('click', (_event, d) => {
        this.router.navigate(['/entity', d.id]);
      })
      .call(
        d3.drag<SVGGElement, GraphNode>()
          .on('start', (event, d) => {
            if (!event.active) this.simulation!.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) this.simulation!.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          }) as any
      );

    // Node circles
    node.append('circle')
      .attr('r', d => d.isFocus ? 18 : 13)
      .attr('fill', d => d.isFocus ? '#2b6cb0' : '#68d391')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    // Node labels
    node.append('text')
      .attr('dy', d => d.isFocus ? 30 : 25)
      .attr('text-anchor', 'middle')
      .attr('font-size', d => d.isFocus ? 12 : 10)
      .attr('font-weight', d => d.isFocus ? '700' : '400')
      .attr('fill', '#333')
      .text(d => d.name.length > 20 ? d.name.slice(0, 18) + '…' : d.name);

    // Relationship count below name
    node.append('text')
      .attr('dy', d => d.isFocus ? 42 : 37)
      .attr('text-anchor', 'middle')
      .attr('font-size', 9)
      .attr('fill', '#999')
      .text(d => d.linkCount ? `${d.linkCount} rel${d.linkCount === 1 ? '' : 's'}` : '');

    // Initials inside circle
    node.append('text')
      .attr('dy', 4)
      .attr('text-anchor', 'middle')
      .attr('font-size', d => d.isFocus ? 11 : 9)
      .attr('font-weight', '600')
      .attr('fill', '#fff')
      .text(d => d.name.split(/\s+/).map(w => w[0] ?? '').join('').slice(0, 2).toUpperCase());

    // Tick
    this.simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      linkLabel
        .attr('x', (d: any) => (d.source.x + d.target.x) / 2)
        .attr('y', (d: any) => (d.source.y + d.target.y) / 2 - 5);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });
  }
}
