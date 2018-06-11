/**
 * /bundleadmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'datepicker',
    'opflow/model/specialty',
    'opflow/model/bundles', 
    'text!opflow/view/bundleadmin/app-content-header.html',
    'text!opflow/view/bundleadmin/list.html'],
    function ($, hbr, moment, datepicker, specialty, bundle, template, listTemplate) {

        var specialties = null;
        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            // Admin users only
            if (OpFlow.AuthorizedUser.RoleType != 'Admin') {
                window.location = '/Home.html';
            }

            $("#content-app-heading").on("click", '#searchButton', function () {
                searchBundles();
            });

            $("#content-app-heading").on("click", '#clearButton', function () {
                $("#specialty").val(null);
            });

            $('.action-buttons-table').on("click", '#new-bundle-button', function () {
                showNewBundleModal();
            });

            $('#add-bundle-modal').on("click", '#save-bundle-button', function () {
                saveNewBundle();
            });

            $('#search-list-target').on("click", '.delete-item-button', deleteBundle);

            // Event handler to edit bundles
            $('#search-list-target').on('click', '.show-edit-item', showEditItem);

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);
            var context = { opflow: OpFlow };
            $('#content-app-heading').html(compiledHeader(context));

            //Get list of groups
            specialty.get(
                function (data) {
                    specialties = data;
                    populateSpecialtyDropdown();
                }
            );
        }

        var refreshPage = function() {

            $.each($specialtySelects, function (i, specialtySelects) {
                var originalValue = $(specialtySelects).data('original-value');
                if (originalValue != '') {
                    $(specialtySelects).val(originalValue);
                }
            });
        };

        var populateSpecialtyDropdown = function () {
            var $specialtySelects = $('.specialty-select');

            $specialtySelects.empty();
            $specialtySelects.append("<option value=''></option>");
            $.each(specialties, function (i, specialty) {
                $specialtySelects.append($('<option>',
                    {
                        value: specialty.SpecialtyID,
                        text: specialty.SpecialtyDescription
                    }));
            });

            refreshPage();
        };

        /**
         * Allow administrators to edit a bundle.
         * @param e
         */
        var showEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $readRow = $this.parent().parent();
            var $editRow = $readRow.next();
            var bundleId = $editRow.data('item-id');
            $readRow.addClass('hidden');
            $editRow
                .removeClass('hidden')

                // Save Item button clicked
                .on('click', '.item-save', function (e) {

                    // Update the bundle interface
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');

                    // Persist the changes to the database.
                    var bundleName = $editRow.find('.item-edit-bundle').val();
                    
                })

                // Discard Edits button clicked
                .on('click', '.item-cancel', function (e) {
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');
                });
        };

        var deleteBundle = function (e) {
            e.preventDefault();
            var deleteButton = $(this);
            var confirmDelete = confirm('Delete this bundle?');

            if (!confirmDelete)
                return;

            var bundleId = deleteButton.data('bundle-id');

            flow.deleteBundle(bundleId, function () {
                searchBundles();
            });

        }

        var searchBundles = function () { // List all defined bundles
            var specialtyId = $('#specialty').val();

            bundle.findBySpecialtyId(specialtyId,
                function (data) {
                    var context = {
                        Bundles: data,
                        Specialties: specialties
                    };
                    var compiledListTemplate = hbr.compile(listTemplate);

                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(context));

                    refreshPage();
                }
            );
        };

        var populateTypeDropdown = function () {
            
        };

        var showNewBundleModal = function () {
            $('#new-bundle-description').val('');
            $('#new-bundle-type').val('');

            $('#add-bundle-modal').modal('show');
        };

        var saveNewBundle = function () {
            var bundleDescription = $('#new-bundle-description').val();
            
            flow.createBundle(bundleDescription, function (data) {
                $('#add-bundle-modal').modal('hide');

                // refresh bundle table as appropriate
                searchBundles();
            });
        }

        // Initialize the page.
        init();

        // Public API
        return {};
    });