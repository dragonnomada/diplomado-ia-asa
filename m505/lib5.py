from transformers import AutoModelForCausalLM, AutoTokenizer

# 1. Usa la ruta de tu carpeta local ("transformers") como primer argumento
local_folder = "transformers"
gguf_filename = "qwen2.5-1.5b-instruct-q8_0.gguf"

# 2. Carga el tokenizer desde el repo oficial (o desde tu carpeta si bajaste los json)
tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen2.5-1.5B-Instruct")

# 3. Carga el modelo apuntando a tu carpeta local
model = AutoModelForCausalLM.from_pretrained(
    local_folder,
    gguf_file=gguf_filename,
    #torch_dtype="auto",
    #device_map="auto"
)

def prompt_system_user(
    prompt_system = "Eres un agente que resuleve las dudas del usuario", 
    prompt_user="No se especificó ningún prompt a atender",
    max_new_tokens=256):
    
    messages = [
        {"role": "system", "content": prompt_system},
        {"role": "user", "content": prompt_user},
    ]
    
    text = tokenizer.apply_chat_template(
        messages, tokenize=False, add_generation_prompt=True
    )
    inputs = tokenizer([text], return_tensors="pt").to(model.device)
    
    generated_ids = model.generate(**inputs, max_new_tokens=max_new_tokens)
    output_ids = generated_ids[0][len(inputs.input_ids[0]):]
    
    return tokenizer.decode(output_ids, skip_special_tokens=True)