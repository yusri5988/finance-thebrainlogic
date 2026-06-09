<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Services\ProcessLogger;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class ClientController extends Controller
{
    public function index(Request $request): Response
    {
        ProcessLogger::start('Client', 'List Clients', 'fetch_data');
        $query = Client::withCount(['invoices', 'quotations']);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $clients = $query->orderBy('name')->paginate(15)->withQueryString();
        ProcessLogger::success('Client', 'List Clients', 'fetch_data');
        ProcessLogger::completed('Client', 'List Clients');

        return Inertia::render('Clients/Index', [
            'clients' => $clients,
            'filters' => $request->only(['search']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Clients/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        ProcessLogger::start('Client', 'Create Client', 'validate_input');
        $request->validate([
            'name'       => 'required|string|max:255',
            'email'      => 'nullable|email|max:255',
            'phone'      => 'nullable|string|max:50',
            'address'    => 'nullable|string|max:1000',
            'sst_reg_no' => 'nullable|string|max:100',
            'notes'      => 'nullable|string|max:1000',
        ]);

        ProcessLogger::success('Client', 'Create Client', 'validate_input');

        ProcessLogger::success('Client', 'Create Client', 'save_data');
        Client::create([
            'name'       => $request->name,
            'email'      => $request->email,
            'phone'      => $request->phone,
            'address'    => $request->address,
            'sst_reg_no' => $request->sst_reg_no,
            'is_active'  => true,
            'notes'      => $request->notes,
        ]);
        ProcessLogger::success('Client', 'Create Client', 'save_data');

        ProcessLogger::completed('Client', 'Create Client', [
            'client_name' => $request->name,
        ]);

        return redirect()->route('clients.index')->with('success', 'Pelanggan berjaya ditambah.');
    }

    public function edit(Client $client): Response
    {
        return Inertia::render('Clients/Edit', [
            'client' => $client,
        ]);
    }

    public function update(Request $request, Client $client): RedirectResponse
    {
        ProcessLogger::start('Client', 'Update Client', 'validate_input');
        $request->validate([
            'name'       => 'required|string|max:255',
            'email'      => 'nullable|email|max:255',
            'phone'      => 'nullable|string|max:50',
            'address'    => 'nullable|string|max:1000',
            'sst_reg_no' => 'nullable|string|max:100',
            'is_active'  => 'boolean',
            'notes'      => 'nullable|string|max:1000',
        ]);

        ProcessLogger::success('Client', 'Update Client', 'validate_input');

        ProcessLogger::success('Client', 'Update Client', 'save_data');
        $client->update($request->only([
            'name', 'email', 'phone', 'address', 'sst_reg_no', 'is_active', 'notes',
        ]));
        ProcessLogger::success('Client', 'Update Client', 'save_data');

        ProcessLogger::completed('Client', 'Update Client', [
            'client_id' => $client->id,
            'client_name' => $client->name,
        ]);

        return redirect()->route('clients.index')->with('success', 'Maklumat pelanggan berjaya dikemaskini.');
    }

    public function destroy(Client $client): RedirectResponse
    {
        ProcessLogger::start('Client', 'Delete Client', 'check_invoices');
        // Cek jika ada invoice aktif
        $hasActiveInvoices = $client->invoices()->whereNotIn('status', ['Cancelled'])->exists();
        if ($hasActiveInvoices) {
            ProcessLogger::warning('Client', 'Delete Client', 'check_invoices', 'Client has active invoices');
            return redirect()->back()->with('error', 'Pelanggan ini tidak boleh dipadam kerana mempunyai invois aktif.');
        }

        ProcessLogger::success('Client', 'Delete Client', 'check_invoices');

        ProcessLogger::success('Client', 'Delete Client', 'delete_data');
        $client->delete();
        ProcessLogger::success('Client', 'Delete Client', 'delete_data');

        ProcessLogger::completed('Client', 'Delete Client', [
            'client_id' => $client->id,
            'client_name' => $client->name,
        ]);

        return redirect()->route('clients.index')->with('success', 'Pelanggan berjaya dipadam.');
    }
}
