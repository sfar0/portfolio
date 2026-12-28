Creating a home lab is one of my favorite projects I've worked on.

This guide is my own setup, which I built using the hardware available to me.

# My Spec
 + Laptop:
	 + **CPU**: i3-8th gen (up to 3.4 GHz).
	 + **RAM**: 8GB.
	 + **Storage**: 256G SSD.


# Infrastructure

Because I want to have a security lab, I opted to install a Type 1 hypervisor instead of
installing a server (Debian server) directly onto my laptop.

*Note:* From now on, I will refer to my laptop as a server.

## Proxmox

Proxmox VE is an open-source, Type 1 hypervisor based on Debian GNU/Linux. It provides a unified
interface for managing **KVM virtual machines**.

- **Kernel-based Virtual Machine (KVM)** is an open source
  [virtualization](https://www.redhat.com/en/topics/virtualization/what-is-virtualization)
  technology for Linux® operating systems. With KVM, Linux can function as a
  [hypervisor](https://www.redhat.com/en/topics/virtualization/what-is-a-hypervisor) that runs
  multiple, isolated [virtual machines
  (VMs)](https://www.redhat.com/en/topics/virtualization/what-is-a-virtual-machine).

# Other Requirements

- USB flash drive (8 GB or larger).
- Ethernet cable for direct connection.
- A computer (Linux laptop) for management.
# Installation

## 1. Download Required Software

- [Proxmox Ve](https://www.proxmox.com/en/downloads)
- [BalenaEtcher](https://etcher.balena.io/)

## 2. Create a Bootable USB

Open balenaEtcher:

1. Select the Proxmox ISO.
2. Choose the USB drive.
3. Flash!

## 3. Boot and Install

1. Insert the USB into the target PC.
2. Enter BIOS/UEFI (press `F2`, `F12`, or `Del` during boot).
3. Set the USB as the first boot device.
4. Select "Install Proxmox VE (Graphical)".
5. Follow the installer prompts:
  - Accept the license agreement.
  - Select the target disk (the NVMe/SSD).
  - Set the country, timezone, and keyboard layout.
  - Set the root password and email.
  - Set the management IP (default: `192.168.100.2`).
  - Confirm and install.

*Note:* the `username` is `root`.
## 4. Verify Installation

After rebooting, you can access the server via the web interface:

```
http://192.168.100.2:8006
```


# Connecting the Server to My Other Machine

To access the Web GUI from my laptop *PC1* (`It runs Linux under the hood`) via a direct Ethernet cable (no router needed).

*Note:* there is another method to connect. However, a direct Ethernet connection is the simplest way to manage our server. Both machines communicate on a private network (`192.168.100.x`).

## Check Network Interfaces

On the **server terminal:**

```bash
ip a
```

Look for:
- `vmbr0:` virtual bridge (has the server IP `192.168.100.2`)
- `enx...:` physical Ethernet interface (state DOWN by default)

*Note:* A network bridge connects multiple network interfaces at Layer 2 (data link layer), allowing them to function as a single network segment. `vmbr0` acts as a virtual switch; VMs, the physical port, and the host all connect through it.


## Establish the Bridge

We are creating a bridge between *PC1* and the server to establish a connection between them and access the Web interface.

```bash
# Bring the physical interface up
ip link set enx000ec6aec768 up

# Add the physical interface into the bridge
brctl addif vmbr0 enx000ec6aec768

# Verify the bridge is working
brctl show vmbr0


# Expected output:
# bridge name    bridge id          STP enabled    interfaces
# vmbr0          8000.000ec6aec768  no             enx000ec6aec768
```

 *Note:* STP (Spanning Tree Protocol) prevents network loops in bridged environments. It's disabled here because we have a simple point-to-point connection with no loop risk.


## Set IP on PC1

**PC1 terminal:**

You can choose any IP as long as it is in the same network as our server.

```bash
# Add an IP address on the Ethernet interface
sudo ip addr add 192.168.100.3/24 dev enp4s0

# Bring the interface up
sudo ip link set enp4s0 up
```


**How to find your Ethernet interface name:**

```bash
ip link show
```

Look for the physical Ethernet interface (not `lo` or `wlan`). Common names: `enp4s0`, `enp3s0`, `eth0`, `enx...`.


## Add Route on PC1

```bash
sudo ip route add 192.168.100.0/24 dev enp4s0
```

- This route tells PC1: "to reach anything on `192.168.100.x`, use `enp4s0` (Ethernet)."


## Verify Connectivity

```bash
# Test connection from PC1 to the server
ping 192.168.100.2
```

If ping succeeds, the connection is working. If not, check:

```bash
# Verify the interface is up
ip link show enp4s0

# Verify the IP is assigned
ip addr show enp4s0

# Verify the route exists
ip route show | grep 192.168.100

# Check that the cable is connected
ip link show enp4s0 | grep "state UP"
```

## Access Web GUI

Open a browser on *PC1*:

```
https://192.168.100.2:8006
```

- Click **Advanced → Proceed** on the certificate warning (self-signed cert).
- Log in:

```
Username: root
Password: [your install password]
```

# Still working on it
## Sharing Internet
