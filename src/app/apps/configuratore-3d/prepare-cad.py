"""Extract original Rhino cached render meshes; requires rhino3dm.
Usage: python prepare-cad.py input.3dm
Coordinates become metres, Y-up, front facing positive Z.
"""
import sys, json, math
from pathlib import Path
import rhino3dm as r

doc = r.File3dm.Read(sys.argv[1])
definitions = {str(d.Id): d for d in doc.InstanceDefinitions}
objects = {str(o.Attributes.Id): o for o in doc.Objects}
children = {str(i) for d in doc.InstanceDefinitions for i in d.GetObjectIds()}
codes = ['6001','6002','6003','10301','10302','10303','10304','10305','10306','10307','14601','14602']
output = {code: [] for code in codes}
missing = []

def extract(g, matrix, slot, role):
    if isinstance(g, r.InstanceReference):
        d = definitions[str(g.ParentIdefId)]
        for oid in d.GetObjectIds():
            extract(objects[str(oid)].Geometry, g.Xform, slot, role)
        return
    meshes = [f.GetMesh(r.MeshType.Render) for f in g.Faces] if isinstance(g,r.Brep) else [g.GetMesh(r.MeshType.Render)] if isinstance(g,r.Extrusion) else [g] if isinstance(g,r.Mesh) else []
    positions, indices = [], []
    mirrored=False
    if matrix:
        t=matrix
        determinant=t.M00*(t.M11*t.M22-t.M12*t.M21)-t.M01*(t.M10*t.M22-t.M12*t.M20)+t.M02*(t.M10*t.M21-t.M11*t.M20)
        mirrored=determinant<0
    for m in meshes:
        if m is None:
            missing.append((slot,role)); continue
        offset=len(positions)//3
        for v in m.Vertices:
            p=r.Point3d(v.X,v.Y,v.Z)
            if matrix: p.Transform(matrix)
            positions.extend([round((p.X-slot*2000)/1000,6),round(p.Z/1000,6),round(-p.Y/1000,6)])
        for face in m.Faces:
            a,b,c,d=face
            indices.extend([offset+a,offset+c,offset+b] if mirrored else [offset+a,offset+b,offset+c])
            if c!=d: indices.extend([offset+a,offset+d,offset+c] if mirrored else [offset+a,offset+c,offset+d])
    if positions: output[codes[slot]].append({'role':role,'p':positions,'i':indices})

for o in doc.Objects:
    if str(o.Attributes.Id) in children: continue
    g=o.Geometry
    if isinstance(g,r.InstanceReference):
        name=definitions[str(g.ParentIdefId)].Name
        slot=int((g.Xform.M03+1)//2000)
        local=g.Xform.M03-slot*2000
        role=('left' if local<100 else 'right') if 'fianco' in name else 'hardware'
    elif isinstance(g,(r.Brep,r.Extrusion)):
        b=g.GetBoundingBox(); slot=int((b.Min.X+0.01)//2000)
        role='door' if b.Max.Y-b.Min.Y<25 and b.Min.Y<-200 else 'frame'
    else: continue
    extract(g,None,slot,role)

if missing: raise RuntimeError(f'Missing render meshes: {missing}')
target=Path(__file__).parent/'data'/'linea-meshes.json'
target.parent.mkdir(exist_ok=True)
target.write_text(json.dumps(output,separators=(',',':')))
previews={}
for code,meshes in output.items():
    previews[code]=[]
    for m in meshes:
        if m['role']=='hardware': continue
        xs=m['p'][0::3]; ys=m['p'][1::3]
        if max(xs)-min(xs)<.005 or max(ys)-min(ys)<.005: continue
        previews[code].append([m['role'],round(min(xs),5),round(min(ys),5),round(max(xs)-min(xs),5),round(max(ys)-min(ys),5)])
(target.parent/'fronts.json').write_text(json.dumps(previews,separators=(',',':')))
for code,meshes in output.items(): print(code,len(meshes),sum(len(m['i'])//3 for m in meshes),'triangles',sorted(set(m['role'] for m in meshes)))
print(target.stat().st_size,'bytes')
