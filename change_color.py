from PIL import Image
import os

def cyan_to_white(input_path, output_path):
    if not os.path.exists(input_path):
        print(f"File not found: {input_path}")
        return
        
    img = Image.open(input_path).convert("RGBA")
    data = img.getdata()

    new_data = []
    for r, g, b, a in data:
        if a == 0:
            new_data.append((r, g, b, a))
            continue
            
        # Detect if the pixel is predominantly red
        if r > g + 20 and r > b + 20:
            # It's part of the red heart or red "saúde" text
            new_data.append((r, g, b, a))
        else:
            # It's part of the cyan logo or text, change to white
            # We keep the original alpha (a) to preserve smooth edges
            new_data.append((255, 255, 255, a))

    img.putdata(new_data)
    img.save(output_path, "PNG")
    print(f"Saved {output_path}")

if __name__ == "__main__":
    cyan_to_white("public/logo.png", "public/logo.png")
