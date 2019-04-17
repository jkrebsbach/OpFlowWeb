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

        $('.main-content-row').on('click', '#location-create-btn', createLocation);
        
        // Populate the page with data
        refreshPage();
    };

    /**
     * Set up initial page properties
     */
    var refreshPage = function() {
        internal.getSetup(function(data) {
            _providers = data;

            var provider = _.find(data, { ProviderID: OpFlow.AuthorizedUser.ProviderID });
            var context = {
                Providers: data,
                Locations: provider.Locations
            };

            $('.admin-div').html(compiledHeaderTemplate(context));
            $('.select2').select2({ tags: true });

            $('#assign-provider').val(OpFlow.AuthorizedUser.ProviderID);
            $('#assign-location').val(OpFlow.AuthorizedUser.LocationID);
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
    
    // Initialize the page.
    init();

    // Public API
    return {};
});