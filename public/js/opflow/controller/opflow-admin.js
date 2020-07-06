/**
 * /administration.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'select2',
    'opflow/model/internal',
    'text!opflow/view/opflow-admin/app-content-header.html'
], function ($, hbr, lodash, select2, internal, headerTemplate) {

    var _providers;
    var compiledHeaderTemplate = hbr.compile(headerTemplate);

    var init = function () {

        // Event handler for import type change
        $('.main-content-row').on('click', '#assign-update-btn', updateAssignedLocation);
        $('.admin-div').on('change', '#assign-provider', updateProvider);

        $('.admin-div').on('click', '.show-edit-item', toggleEditMode);
        $('.admin-div').on('click', '.item-save', saveLocationEdit);
        $('.admin-div').on('click', '.specialty-save', saveMasterSpecialtyEdit);

        $('.admin-div').on('click', '#specialty-create-btn', showCreateMasterSpecialty);
        $('.admin-div').on('click', '.delete-specialty', deleteMasterSpecialty);

        $('#add-specialty-modal').on('click', '#new-specialty-btn', createMasterSpecialty);

        $('.main-content-row').on('click', '#location-create-btn', createLocation);
        
        // Populate the page with data
        refreshPage();
    };

    /**
     * Set up initial page properties
     */
    var refreshPage = function () {
        $('#please-wait-modal').modal('show');
        internal.getSetup(function(context) {
            _providers = context.Providers;

            var provider = _.find(context.Providers, { ProviderID: OpFlow.AuthorizedUser.ProviderID });
            context.Locations = provider.Locations;

            $('.admin-div').html(compiledHeaderTemplate(context));
            $('.select2').select2({ tags: true });

            $('#assign-provider').val(OpFlow.AuthorizedUser.ProviderID);
            $('#assign-location').val(OpFlow.AuthorizedUser.LocationID);

            $('#please-wait-modal').modal('hide');
        });
    };

        var toggleEditMode = function (e) {
            e.preventDefault();

            var $readRow = $(this).closest('tr');
            var $editRow = $readRow.next();

            $readRow.addClass('hidden');
            $editRow.removeClass('hidden');
        };

        var saveLocationEdit = function (e) {
            e.preventDefault();

            var locationId = $(this).data('id');
            var $row = $(this).closest('tr');
            
            internal.updateLocation(locationId,
                $row.find('.tray-high').val(),
                $row.find('.tray-med').val(),
                $row.find('.tray-low').val(),
                $row.find('.surgeon-high').val(),
                $row.find('.surgeon-med').val(),
                $row.find('.surgeon-low').val(),
                $row.find('.audit-high').val(),
                $row.find('.audit-med').val(),
                $row.find('.audit-low').val(),
                $row.find('.daily-target').val(),
                function (data) {
                refreshPage();
            });
        };

    var updateProvider = function() {
        var $providerSelect = $('#assign-provider');
        var providerId = parseInt($providerSelect.val());

        var provider = _.find(_providers, { ProviderID: providerId });

        var context = {
            Providers: _providers,
            Locations: provider.Locations
        };

        $('.admin-div').html(compiledHeaderTemplate(context));
        $('#assign-provider').val(providerId);
    };

    var updateAssignedLocation = function() {
        var providerId = $('#assign-provider').val();
        var locationId = $('#assign-location').val();
        
        internal.setLocation(providerId, locationId, function(data) {
            alert('Please sign out to refresh user info');
        });
    };

    var createLocation = function() {
        var provider = $('#create-provider').val();
        var location = $('#create-location').val();

        if (provider == '' || location == '') {
            alert('Please provide values for Provider & Location');
            return;
        }

        var proceed = confirm('Create new location?');
        if (!proceed)
            return;

        internal.addLocation(provider, location, function(data) {
            window.location.reload(true);
        });
    };

    var saveMasterSpecialtyEdit = function (e) {
        e.preventDefault();

        var $row = $(this).closest('tr');
        var specialtyId = $row.data('id');
        var specialtyName = $row.find('.specialty-name-edit').val();

        $('#please-wait-modal').modal('show');
        internal.updateMasterSpecialty(specialtyId, specialtyName, function (data) {
            refreshPage();
        });
    };

        var showCreateMasterSpecialty = function (e) {
            e.preventDefault();

            $('#new-specialty-name').val('');

            $('#add-specialty-modal').modal('show');
        };
        var createMasterSpecialty = function (e) {
            e.preventDefault();

            var specialtyName = $('#new-specialty-name').val();

            if (specialtyName == '') {
                alert('Provide name for new specialty');
                return;
            }

            $('#please-wait-modal').modal('show');
            internal.createMasterSpecialty(specialtyName, function (data) {
                refreshPage();
            });

            $('#add-specialty-modal').modal('hide');
        };
    var deleteMasterSpecialty = function (e) {
        e.preventDefault();

        var proceed = confirm('Delete this master specialty option?');
        if (!proceed)
            return;

        var $row = $(this).closest('tr');
        var specialtyId = $row.data('id');

        $('#please-wait-modal').modal('show');
        internal.deleteMasterSpecialty(specialtyId, function (data) {
            refreshPage();
        });
    };
    
    // Initialize the page.
    init();

    // Public API
    return {};
});