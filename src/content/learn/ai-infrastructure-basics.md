---
slug: "ai-infrastructure-basics"
title: "AI infrastructure"
level: "advanced"
summary: "The systems underneath machine learning: GPUs and CUDA, memory limits, training versus inference, distributed training, KV caches in LLM serving, and the tooling around them."
minutes: 13
technologies: ["cuda", "pytorch", "vllm", "ollama", "ray", "kubeflow", "onnx", "faiss"]
glossary: []
further_reading: [{"title":"CUDA Programming Guide: programming model","url":"https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html"},{"title":"Efficient Memory Management for Large Language Model Serving with PagedAttention","url":"https://arxiv.org/abs/2309.06180"}]
order: 22
---

## What AI infrastructure has to do

Most modern machine learning is dominated by large amounts of arithmetic on arrays of numbers (tensors), with data moved between memory and processors. The infrastructure question is therefore how to supply enough parallel compute, enough fast memory and enough bandwidth between machines, and how to keep expensive accelerators busy. Two workloads shape the design and need different treatment:

- **Training** adjusts a model's parameters from data. It is throughput-oriented, runs for hours to weeks, and needs the whole model, its gradients and optimizer state in memory.
- **Inference** uses a trained model to answer requests. It is latency-sensitive, runs continuously, and must serve many users at once.

## Why GPUs

A CPU has a few powerful cores optimised for varied, branching code. A GPU has many simpler processing units and high memory bandwidth, well suited to applying the same operation to large arrays. NVIDIA's CUDA is the programming platform for its GPUs. The CUDA Programming Guide describes launching a kernel, a function run by many threads at once, where threads are organised into blocks and blocks into a grid. Host (CPU) code launches the work and the GPU executes it, connected by an interconnect such as PCIe or NVLink.

```text
 CPU (host) ---PCIe/NVLink---> GPU
   launches kernel               grid
                                  +-- block 0: threads 0..255
                                  +-- block 1: threads 0..255
                                  +-- ...
```

Most practitioners do not write kernels by hand. Frameworks such as PyTorch call vendor-optimised libraries and generate kernels. AMD's ROCm is a counterpart stack for AMD GPUs; the degree of framework support varies, so check the framework's documentation for your hardware.

## Memory is the constraint

GPU memory is limited and costly, and it is often the first thing you run out of. For training, memory holds parameters, gradients, optimizer state and activations; for inference it holds parameters and per-request state. Rough arithmetic helps: a model with N parameters stored at 2 bytes each needs about 2N bytes for the weights alone, before any working memory. Techniques that reduce this include lower numeric precision, quantization (storing weights in fewer bits at some quality cost, which must be evaluated for each model) and offloading to host memory.

A quick look at your devices:

```bash
nvidia-smi                      # utilisation, memory use, running processes
python -c "import torch; print(torch.cuda.is_available(), torch.cuda.device_count())"
```

## A minimal training loop

```python
import torch
model = torch.nn.Linear(10, 1).cuda()
opt = torch.optim.SGD(model.parameters(), lr=0.01)
x, y = torch.randn(64, 10).cuda(), torch.randn(64, 1).cuda()
for _ in range(100):
    loss = torch.nn.functional.mse_loss(model(x), y)
    opt.zero_grad(); loss.backward(); opt.step()
```

The loop shows the three steps every framework repeats: forward pass, backward pass (gradients), parameter update. Production loops add data loading, mixed precision, checkpointing and logging.

## Distributed training

When one GPU is too slow or too small, work is split. The common strategies, described generally here (see your framework's documentation for specifics):

- **Data parallelism:** each GPU holds a model copy and processes a different slice of each batch; gradients are averaged across GPUs each step with a collective operation (all-reduce).
- **Model (tensor or pipeline) parallelism:** the model itself is divided across GPUs, needed when it does not fit on one.
- **Sharded approaches:** parameters, gradients and optimizer state are partitioned across workers to save memory.

All of them depend on fast communication between devices and nodes. Interconnect bandwidth and topology therefore matter as much as GPU count, and a slow network leaves GPUs idle. Long jobs fail, so training writes checkpoints and the scheduler must be able to restart from them. Orchestration systems such as Ray and Kubernetes-based platforms like Kubeflow place and supervise these jobs.

## Serving language models

Serving a large language model generates text one token at a time, and each new token attends to everything before it. To avoid recomputation the server stores the attention keys and values of earlier tokens, the KV cache. The vLLM paper observes that this cache memory for each request is huge and grows and shrinks dynamically, so inefficient management wastes memory through fragmentation and duplication and limits batch size. Its answer, PagedAttention, is inspired by virtual memory paging in operating systems, and the authors report that vLLM improves throughput of popular models by 2 to 4 times at the same latency compared with the systems they evaluated. That figure is the paper's own measurement under its stated setup; treat it as an example, not a guarantee.

Serving systems combine several ideas: continuous batching (adding new requests to a running batch), quantized weights, multi-GPU model splits and request scheduling. Tools differ in goal; as generally described (not verified against their documentation here), vLLM aims at high-throughput server deployment, while Ollama aims at running models easily on a single machine.

## Moving models between tools

Trained models need a portable form. ONNX defines an open format for model graphs so a model exported from one framework can run on another runtime. Not every operator or model converts cleanly, so test the exported model against the original's outputs.

## Retrieval and vector search

Applications that ground model answers in documents compute embeddings (vectors representing text) and search for nearby vectors. Libraries such as FAISS implement approximate nearest-neighbour search; databases add storage and filtering. Index type trades recall against speed and memory, and the right setting is measured on your data.

## Operations

Watch GPU utilisation, memory, queue depth, time to first token and tokens per second for serving; step time and data-loading stalls for training. Control cost with right-sized hardware, batching and shutting down idle capacity. Version the data, code, configuration and model together so a result can be reproduced.

## Related technologies

CUDA is NVIDIA's GPU platform; PyTorch is a widely used framework. vLLM and Ollama serve models; Ray and Kubeflow orchestrate workloads; ONNX is an interchange format; FAISS provides vector search.

## Sources

- CUDA Programming Guide, programming model: https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html
- PagedAttention and vLLM paper: https://arxiv.org/abs/2309.06180
